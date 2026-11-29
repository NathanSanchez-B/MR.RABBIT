require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');
// firebase-admin v14 solo expone la API modular (admin.auth() / admin.credential ya no existen)
const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { z } = require('zod');
const crypto = require('crypto');

// Global Error Handlers
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // El estado del proceso ya no es confiable: terminar y dejar que el supervisor lo reinicie
  process.exit(1);
});

// CSRF: la API no usa cookies ni sesiones. /api/checkout se autentica con un Bearer token
// en un header (un sitio ajeno no puede añadirlo) y /webhook con una firma HMAC.
// nosemgrep: javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage
const app = express();
const PORT = process.env.PORT || 4000;
const MAX_ITEM_QUANTITY = 20;

// Initialize Firebase Admin (Required for price validation)
try {
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
  } else {
    console.warn('Credenciales de Firebase Admin incompletas: usando Application Default Credentials');
    initializeApp();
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
  methods: ['GET', 'POST']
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

// Esquema de validación para el checkout (el usuario sale del ID token, no del body)
const checkoutSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1).max(128),
    name: z.string().max(300).optional(),
    quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY),
    selectedOptions: z.record(z.string().min(1).max(80), z.string().min(1).max(120)).nullable().optional()
  })).min(1, 'El carrito está vacío').max(50)
});

// Verifica el Firebase ID Token enviado en Authorization: Bearer <token>
const requireAuth = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer (.+)$/);
  if (!match) {
    return res.status(401).json({ error: 'Autenticación requerida' });
  }
  try {
    req.user = await getAuth().verifyIdToken(match[1]);
    return next();
  } catch (error) {
    console.error('ID token inválido:', error.code || error.message);
    return res.status(401).json({ error: 'Token de autenticación inválido' });
  }
};

// Exige que el usuario autenticado tenga role === 'admin' en users/{uid} (usar después de requireAuth)
const requireAdmin = async (req, res, next) => {
  try {
    const userSnap = await db.collection('users').doc(req.user.uid).get();
    if (!userSnap.exists || userSnap.data().role !== 'admin') {
      return res.status(403).json({ error: 'Se requieren permisos de administrador' });
    }
    return next();
  } catch (error) {
    console.error('Error verificando rol de administrador:', error);
    return res.status(500).json({ error: 'No se pudo verificar el rol del usuario' });
  }
};

// Firma una subida a Cloudinary. El API secret nunca sale del servidor y la firma
// solo es válida para la carpeta indicada y durante ~1 h (Cloudinary rechaza timestamps viejos).
const CLOUDINARY_UPLOAD_FOLDER = 'mr-rabbit/products';

app.post('/api/cloudinary/sign', requireAuth, requireAdmin, (req, res) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    console.error('Cloudinary no configurado: faltan CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET');
    return res.status(500).json({ error: 'Subida de imágenes no configurada en el servidor' });
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = CLOUDINARY_UPLOAD_FOLDER;
  // Firma oficial de Cloudinary: parámetros ordenados alfabéticamente + API secret, en SHA-1.
  // SHA-1 aquí es un requisito del protocolo de Cloudinary (firma con secreto), no un hash de contraseñas.
  const signature = crypto.createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest('hex');

  res.set('Cache-Control', 'no-store');
  return res.json({ signature, timestamp, apiKey, cloudName, folder });
});

app.post('/api/checkout', requireAuth, async (req, res) => {
  try {
    const parseResult = checkoutSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Datos de carrito inválidos', details: parseResult.error.issues });
    }

    // Agrupar cantidades totales por productId para validar el stock total disponible,
    // y agrupar líneas por (productId + selectedOptions ordenadas) para preservar cada configuración de paquete.
    const totalQuantitiesByProduct = new Map();
    const groupedLines = new Map();

    for (const item of parseResult.data.items) {
      const nextProductTotal = (totalQuantitiesByProduct.get(item.productId) || 0) + item.quantity;
      if (nextProductTotal > MAX_ITEM_QUANTITY) {
        return res.status(400).json({
          error: `Se excedió el límite máximo de ${MAX_ITEM_QUANTITY} unidades por producto.`
        });
      }
      totalQuantitiesByProduct.set(item.productId, nextProductTotal);

      const rawOpts = item.selectedOptions && typeof item.selectedOptions === 'object'
        ? item.selectedOptions
        : null;
      const sortedOptsKey = rawOpts && Object.keys(rawOpts).length > 0
        ? Object.keys(rawOpts).sort().map((k) => `${k.trim()}:${String(rawOpts[k]).trim()}`).join('|')
        : '';
      const lineKey = `${item.productId}__${sortedOptsKey}`;

      if (groupedLines.has(lineKey)) {
        groupedLines.get(lineKey).quantity += item.quantity;
      } else {
        groupedLines.set(lineKey, {
          productId: item.productId,
          quantity: item.quantity,
          selectedOptions: rawOpts
        });
      }
    }

    // Consultar cada producto único en Firestore y validar existencia, estado y stock total
    const productsMap = new Map();
    for (const [productId, totalQuantity] of totalQuantitiesByProduct) {
      const productSnap = await db.collection('products').doc(productId).get();

      if (!productSnap.exists) {
        return res.status(400).json({ error: `Producto no encontrado: ${productId}` });
      }

      const productData = productSnap.data();
      if (productData.isActive !== true) {
        return res.status(400).json({ error: `Producto no disponible: ${productData.name}` });
      }
      if (!Number.isFinite(Number(productData.stock)) || Number(productData.stock) < totalQuantity) {
        return res.status(400).json({ error: `Stock insuficiente para: ${productData.name}` });
      }

      const realPrice = Number(productData.price);
      if (!Number.isFinite(realPrice) || realPrice < 0) {
        return res.status(400).json({ error: `Precio inválido para: ${productData.name}` });
      }

      productsMap.set(productId, { productData, realPrice });
    }

    // VALIDACIÓN DE LÍNEAS Y OPCIONES DE PAQUETES CONFIGURABLES (isBundle)
    const formattedItems = [];
    const cart = [];
    let total = 0;

    for (const line of groupedLines.values()) {
      const { productId, quantity, selectedOptions } = line;
      const { productData, realPrice } = productsMap.get(productId);

      let validatedOptions = null;
      if (productData.isBundle === true) {
        const bundleOptions = Array.isArray(productData.bundleOptions) ? productData.bundleOptions : [];
        if (bundleOptions.length > 0) {
          if (!selectedOptions || typeof selectedOptions !== 'object') {
            return res.status(400).json({
              error: `Debes elegir las opciones del paquete: ${productData.name}`
            });
          }

          validatedOptions = {};
          for (const group of bundleOptions) {
            const label = typeof group?.label === 'string' ? group.label.trim() : '';
            const choices = Array.isArray(group?.choices)
              ? group.choices.map((c) => String(c).trim()).filter(Boolean)
              : [];
            if (!label || choices.length === 0) continue;

            const chosen = typeof selectedOptions[label] === 'string'
              ? selectedOptions[label].trim()
              : '';
            if (!chosen) {
              return res.status(400).json({
                error: `Falta seleccionar "${label}" en el paquete: ${productData.name}`
              });
            }
            if (!choices.includes(chosen)) {
              return res.status(400).json({
                error: `La opción "${chosen}" no es válida para "${label}" en: ${productData.name}`
              });
            }
            validatedOptions[label] = chosen;
          }

          const extraKeys = Object.keys(selectedOptions).filter(
            (key) => !Object.prototype.hasOwnProperty.call(validatedOptions, key.trim())
          );
          if (extraKeys.length > 0) {
            return res.status(400).json({
              error: `Opciones no válidas enviadas para el paquete: ${productData.name}`
            });
          }
        }
      }

      const optionsLabel = validatedOptions && Object.keys(validatedOptions).length > 0
        ? ` (${Object.entries(validatedOptions).map(([k, v]) => `${k}: ${v}`).join(', ')})`
        : '';

      total += realPrice * quantity;
      formattedItems.push({
        id: productId,
        title: `${productData.name}${optionsLabel}`,
        quantity,
        unit_price: realPrice,
        currency_id: 'MXN'
      });
      cart.push({
        productId,
        name: productData.name,
        price: realPrice,
        quantity,
        imageUrl: productData.imageUrl || '',
        category: productData.category || '',
        petType: productData.petType || '',
        freeShipping: Boolean(productData.freeShipping),
        selectedOptions: validatedOptions
      });
    }

    // Crear la orden 'pendiente' ANTES de generar el pago; su ID es el external_reference
    const orderRef = db.collection('orders').doc();
    await orderRef.set({
      userId: req.user.uid,
      clientEmail: req.user.email || 'No registrado',
      clientPhone: req.user.phone_number || 'No registrado',
      cart,
      total: Math.round(total * 100) / 100,
      status: 'pendiente',
      metodoEntrega: 'Retiro en Tienda',
      createdAt: FieldValue.serverTimestamp()
    });

    try {
      const preference = new Preference(mpClient);
      const frontendBaseUrl = (process.env.FRONTEND_URL || 'https://mrrabbitmexico.com.mx').replace(/\/$/, '');

      const preferencePayload = {
        items: formattedItems,
        back_urls: {
          success: `${frontendBaseUrl}/pago/exito`,
          failure: `${frontendBaseUrl}/pago/fallo`,
          pending: `${frontendBaseUrl}/pago/pendiente`
        },
        external_reference: orderRef.id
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
      await orderRef.update({ preferenceId: response.id });

      return res.json({
        orderId: orderRef.id,
        preferenceId: response.id,
        init_point: response.init_point
      });
    } catch (prefError) {
      // No dejar órdenes huérfanas si no se pudo crear la preferencia de pago
      await orderRef.delete().catch(() => {});
      throw prefError;
    }
  } catch (error) {
    console.error('Error en /api/checkout:', error);
    res.status(500).json({ error: 'Error interno al generar la preferencia de pago.' });
  }
});

// Validación de firma de Webhook de MercadoPago (exige MERCADOPAGO_WEBHOOK_SECRET)
const verifySignature = (req) => {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) return false;

  const signatureHeader = req.headers['x-signature'];
  const requestId = req.headers['x-request-id'];
  if (typeof signatureHeader !== 'string' || typeof requestId !== 'string') return false;

  let ts, v1;
  signatureHeader.split(',').forEach(part => {
    const [key, value] = part.split('=');
    if (key && value) {
      if (key.trim() === 'ts') ts = value.trim();
      if (key.trim() === 'v1') v1 = value.trim();
    }
  });
  if (!ts || !v1) return false;

  // MercadoPago firma con el data.id de la query string (en minúsculas si es alfanumérico)
  const rawDataId = req.query['data.id'] ?? req.body?.data?.id;
  if (rawDataId === undefined || rawDataId === null) return false;
  const dataId = String(rawDataId).toLowerCase();

  const manifest = `id:${dataId};request-id:${requestId};ts:${ts};`;
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest();

  if (!/^[0-9a-f]{64}$/i.test(v1)) return false;
  const received = Buffer.from(v1, 'hex');
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
};

// Marca la orden como pagada y descuenta stock de forma atómica e idempotente.
// Devuelve un código de resultado para registrar qué ocurrió.
const settleApprovedPayment = async (orderId, payment) => {
  const orderRef = db.collection('orders').doc(orderId);
  return db.runTransaction(async (tx) => {
    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists) return 'order_not_found';

    const order = orderSnap.data();
    if (order.status === 'pagado') return 'already_paid'; // idempotencia ante reintentos del webhook

    const paidAmount = Number(payment.transaction_amount);
    if (payment.currency_id !== 'MXN' || !(paidAmount + 0.001 >= Number(order.total))) {
      // No se marca como pagada: queda señalada para revisión manual
      tx.update(orderRef, {
        paymentIssue: 'monto_o_moneda_no_coincide',
        paymentId: String(payment.id),
        updatedAt: FieldValue.serverTimestamp()
      });
      return 'amount_mismatch';
    }

    // Agrupar cantidades por productId por si la orden incluye varias líneas del mismo paquete con distintas opciones
    const qtyByProduct = new Map();
    for (const item of order.cart) {
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + Number(item.quantity || 0));
    }

    // Todas las lecturas antes de las escrituras
    const productEntries = Array.from(qtyByProduct.entries());
    const productRefs = productEntries.map(([pid]) => db.collection('products').doc(pid));
    const productSnaps = await Promise.all(productRefs.map((ref) => tx.get(ref)));

    let stockIssue = false;
    productSnaps.forEach((snap, index) => {
      const quantity = productEntries[index][1];
      const currentStock = snap.exists ? Number(snap.data().stock) || 0 : 0;
      if (currentStock < quantity) stockIssue = true;
      if (snap.exists) {
        tx.update(productRefs[index], { stock: Math.max(0, currentStock - quantity) });
      }
    });

    tx.update(orderRef, {
      status: 'pagado',
      paymentId: String(payment.id),
      paidAt: FieldValue.serverTimestamp(),
      ...(stockIssue ? { stockIssue: true } : {})
    });
    return 'paid';
  });
};

app.post('/webhook', async (req, res) => {
  try {
    if (!process.env.MERCADOPAGO_WEBHOOK_SECRET) {
      console.error('MERCADOPAGO_WEBHOOK_SECRET no configurado: webhook rechazado');
      return res.status(500).json({ error: 'Webhook no configurado' });
    }
    if (!verifySignature(req)) {
      console.error('Firma de webhook inválida');
      return res.status(403).json({ error: 'Firma inválida' });
    }

    const type = req.body?.type || req.query.type || req.query.topic;
    if (type !== 'payment') {
      return res.status(200).send('OK'); // otros eventos no requieren acción
    }

    const paymentId = String(req.query['data.id'] ?? req.body?.data?.id ?? '');
    if (!/^\d{1,30}$/.test(paymentId)) {
      return res.status(400).json({ error: 'ID de pago inválido' });
    }

    // Se consulta el pago real a MercadoPago; nunca se confía en el cuerpo del webhook
    const payment = await new Payment(mpClient).get({ id: paymentId });

    if (payment.status === 'approved' && payment.external_reference) {
      const result = await settleApprovedPayment(String(payment.external_reference), payment);
      if (result !== 'paid' && result !== 'already_paid') {
        console.error(`Webhook: pago ${paymentId} no aplicado (${result}) para la orden ${payment.external_reference}`);
      }
    }
    res.status(200).send('OK');
  } catch (error) {
    console.error('Error en /webhook:', error);
    res.status(500).send('Error'); // MercadoPago reintentará
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// eslint-disable-next-line no-unused-vars -- Express requiere 4 argumentos para el manejador de errores
app.use((err, req, res, next) => {
  console.error('Error global:', err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`[MR. RABBIT Server] Servidor online`);
});
