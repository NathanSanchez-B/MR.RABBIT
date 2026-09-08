require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { MercadoPagoConfig, Preference } = require('mercadopago');
const admin = require('firebase-admin');
const { getFirestore } = require('firebase-admin/firestore');
const { z } = require('zod');
const crypto = require('crypto');

// Global Error Handlers
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

const app = express();
const PORT = process.env.PORT || 4000;

// Initialize Firebase Admin (Required for price validation)
try {
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
  } else {
    admin.initializeApp();
  }
} catch (error) {
  console.error('Error inicializando Firebase Admin SDK:', error);
}

let db;
try {
  db = getFirestore();
} catch (error) {
  console.error('Error al obtener la instancia de Firestore:', error);
}

// Initialize MercadoPago
const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN || process.env.MP_ACCESS_TOKEN || '';
const mpClient = new MercadoPagoConfig({ accessToken: mpToken });

if (!mpToken) {
  console.error('CRITICAL: MERCADOPAGO_ACCESS_TOKEN no encontrado en .env');
}

// Security Configuration
app.use(helmet());

const allowedOrigins = [
  'http://localhost:5173',
  'https://mrrabbitmexico.com.mx',
  'https://www.mrrabbitmexico.com.mx'
];

if (process.env.FRONTEND_URL && !allowedOrigins.includes(process.env.FRONTEND_URL)) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    // Permitir webhooks que vienen sin origin
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    } else {
      return callback(new Error('Acceso no permitido por CORS'));
    }
  },
  methods: ['GET', 'POST'],
  credentials: true
}));

app.use(express.json());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { status: 429, error: 'Demasiadas solicitudes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', apiLimiter);

app.get('/api/status', (req, res) => {
  res.json({ status: 'online', timestamp: new Date().toISOString(), service: 'MR. RABBIT Backend' });
});

// Esquema de validación para el checkout
const checkoutSchema = z.object({
  userId: z.string().min(1).default('guest'),
  items: z.array(z.object({
    productId: z.string().min(1),
    name: z.string().min(1),
    quantity: z.number().int().min(1),
    price: z.number().optional()
  })).min(1, 'El carrito está vacío')
});

app.post('/api/checkout', async (req, res) => {
  try {
    const parseResult = checkoutSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Datos de carrito inválidos', details: parseResult.error.errors });
    }

    const { items, userId } = parseResult.data;

    // VALIDACIÓN DE PRECIOS CONTRA FIRESTORE
    const formattedItems = [];
    for (const item of items) {
      const productRef = db.collection('products').doc(item.productId);
      const productSnap = await productRef.get();

      if (!productSnap.exists) {
        return res.status(400).json({ error: `Producto no encontrado: ${item.name}` });
      }

      const productData = productSnap.data();
      const realPrice = Number(productData.price);

      formattedItems.push({
        id: item.productId,
        title: productData.name, 
        quantity: item.quantity,
        unit_price: realPrice,
        currency_id: 'MXN'
      });
    }

    const preference = new Preference(mpClient);
    const frontendBaseUrl = (process.env.FRONTEND_URL || 'https://mrrabbitmexico.com.mx').replace(/\/$/, '');

    const preferencePayload = {
      items: formattedItems,
      back_urls: {
        success: `${frontendBaseUrl}/pago/exito`,
        failure: `${frontendBaseUrl}/pago/fallo`,
        pending: `${frontendBaseUrl}/pago/pendiente`
      },
      external_reference: `order_${Date.now()}_${userId}`
    };

    if (process.env.NOTIFICATION_URL) {
      preferencePayload.notification_url = process.env.NOTIFICATION_URL;
    } else if (process.env.NODE_ENV === 'production') {
      preferencePayload.notification_url = `${process.env.BACKEND_URL || 'https://mrrabbitmexico.com.mx'}/webhook`;
    }

    if (frontendBaseUrl.startsWith('https://')) {
      preferencePayload.auto_return = 'approved';
    }

    const response = await preference.create({ body: preferencePayload });

    res.json({
      preferenceId: response.id,
      init_point: response.init_point
    });

  } catch (error) {
    console.error('Error en /api/checkout:', error);
    res.status(500).json({ error: 'Error interno al generar la preferencia de pago.' });
  }
});

// Validación de firma de Webhook de MercadoPago
const verifySignature = (req) => {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) return false;

  const signatureHeader = req.headers['x-signature'];
  const requestId = req.headers['x-request-id'];

  if (!signatureHeader || !requestId) return false;

  const parts = signatureHeader.split(',');
  let ts, v1;
  parts.forEach(part => {
    const [key, value] = part.split('=');
    if (key && value) {
      if (key.trim() === 'ts') ts = value.trim();
      if (key.trim() === 'v1') v1 = value.trim();
    }
  });

  if (!ts || !v1) return false;

  const manifest = `id:${req.body.data?.id};request-id:${requestId};ts:${ts};`;
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(manifest);
  const digest = hmac.digest('hex');

  return digest === v1;
};

app.post('/webhook', (req, res) => {
  try {
    if (process.env.MERCADOPAGO_WEBHOOK_SECRET) {
      const isValid = verifySignature(req);
      if (!isValid) {
        console.error('Firma de webhook inválida');
        return res.status(403).json({ error: 'Firma inválida' });
      }
    }
    res.status(200).send('OK');
  } catch (error) {
    console.error('Error en /webhook:', error);
    res.status(500).send('Error');
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  console.error('Error global:', err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`[MR. RABBIT Server] Servidor online`);
});
