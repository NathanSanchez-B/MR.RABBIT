# MR. RABBIT - E-Commerce Especializado & Guía de Cuidados

MR. RABBIT es una plataforma web de comercio electrónico y material de consulta técnica especializada en la comercialización de alimentos premium, henos selectos y accesorios para pequeñas mascotas domésticas (conejos, cobayas y hámsteres). Este proyecto ha sido estructurado bajo altos estándares de arquitectura de software, combinando un frontend reactivo moderno, un microservicio de procesamiento de cobros en backend y persistencia transaccional en la nube.

---

## 1. Arquitectura y Stack Tecnológico

El sistema implementa una arquitectura desacoplada de Cliente-Servidor sustentada sobre el siguiente conjunto de tecnologías:

*   **Frontend (Single Page Application):**
    *   **React (v18+):** Biblioteca central para la construcción de interfaces modulares basadas en componentes y estados reactivos.
    *   **Vite:** Herramienta de compilación ultrarrápida para desarrollo y bundling de producción.
    *   **React Router Dom:** Gestor de enrutamiento dinámico en el lado del cliente (routing SPA).
    *   **Context API:** Sistema nativo para la gestión de estados globales compartidos (autenticación de usuarios y persistencia temporal del carrito).
*   **Servicios Cloud & Base de Datos:**
    *   **Firebase Authentication:** Motor de registro e inicio de sesión de usuarios seguro (soporte de credenciales email/password).
    *   **Firebase Firestore:** Base de datos NoSQL documental y en tiempo real para almacenar el inventario de productos, credenciales de administración y las órdenes de compra.
*   **Backend & Pasarela de Pagos:**
    *   **Node.js & Express:** Servidor de backend modular encargado de orquestar la integración y generación de preferencias seguras de cobro.
    *   **MercadoPago SDK (v3):** Integración con la pasarela de pagos de Checkout Pro para el procesamiento de transacciones financieras.
    *   **Middleware de Seguridad:** Implementación de cabeceras seguras con **Helmet**, control de acceso a recursos cruzados con **CORS**, y mitigación de ataques de denegación de servicio con **Express Rate Limit**.

---

## 2. Estructura de Carpetas

La distribución modular del código fuente se organiza de la siguiente manera:

```text
MRRABBIT/
├── backend/                       # Servidor Node.js / Express
│   ├── .env                       # Variables de entorno privadas (MercadoPago Token)
│   ├── package.json               # Dependencias del servidor backend
│   └── server.js                  # Lógica del API REST, middlewares y endpoints de pago
├── src/                           # Código fuente del Frontend (React + Vite)
│   ├── assets/                    # Archivos de medios locales (Imágenes de catálogo, logos, fuentes)
│   ├── components/                # Componentes de UI compartidos (Navbar, Footer, WhatsAppButton)
│   ├── context/                   # Contextos de React (AuthContext, CartContext)
│   ├── hooks/                     # Custom Hooks reutilizables (useAuth, useCart)
│   ├── pages/                     # Contenedores de vistas y componentes de página principales
│   │   ├── AdminInventory.jsx     # CRUD administrativo de inventario con Firestore y Cloudinary
│   │   ├── CareGuide.jsx          # Manual interactivo de cuidados responsivo y minimalista
│   │   ├── CartPage.jsx           # Carrito de compras con peticiones HTTP al checkout
│   │   ├── Catalog.jsx            # Catálogo interactivo con filtrado por tipo de mascota
│   │   ├── CheckoutResult.jsx     # Receptor de estados de MercadoPago y registro en Firestore
│   │   ├── Home.jsx               # Página de inicio de MR. RABBIT
│   │   ├── Login.jsx              # Vista de autenticación del cliente
│   │   └── Register.jsx           # Formulario de registro de nuevas cuentas
│   ├── services/                  # Inicialización y configuración de clientes Firebase
│   │   └── firebase.js            # Instancias de auth, db (Firestore) y storage
│   ├── App.jsx                    # Enrutador principal y layout general
│   ├── index.css                  # Hoja de estilos global y tokens de diseño
│   └── main.jsx                   # Punto de entrada de la aplicación React
├── .env.local                     # Variables de entorno públicas del Frontend (Firebase Config)
├── firebase.json                  # Reglas y configuraciones de despliegue en Firebase Hosting
├── package.json                   # Dependencias del frontend
└── README.md                      # Documentación técnica del sistema
```

---

## 3. Configuración del Entorno y Variables

Para iniciar el sistema de manera local, es fundamental declarar las llaves y variables de entorno correspondientes tanto para el cliente como para el backend.

### A. Configuración del Frontend (`.env.local` en la raíz del proyecto)
Crea un archivo llamado `.env.local` y añade tus credenciales del SDK de Firebase:

```env
VITE_FIREBASE_API_KEY=tu-api-key-de-firebase
VITE_FIREBASE_AUTH_DOMAIN=tu-auth-domain.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu-project-id
VITE_FIREBASE_STORAGE_BUCKET=tu-storage-bucket.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu-messaging-sender-id
VITE_FIREBASE_APP_ID=tu-app-id
VITE_BACKEND_URL=http://localhost:4000
VITE_MP_PUBLIC_KEY=tu-public-key-mercadopago
```

### B. Configuración del Backend (`.env` dentro de la carpeta `backend/`)
Crea un archivo llamado `.env` dentro de la carpeta `backend/` y configura el puerto de escucha y las credenciales del API de MercadoPago:

```env
PORT=4000
FRONTEND_URL=http://localhost:5173
MERCADOPAGO_ACCESS_TOKEN=tu-access-token-de-mercadopago (Ej: APP_USR-... o TEST-...)
MERCADOPAGO_WEBHOOK_SECRET=tu-secreto-webhook-de-mercadopago
FIREBASE_PROJECT_ID=tu-project-id
FIREBASE_CLIENT_EMAIL=tu-client-email
FIREBASE_PRIVATE_KEY="tu-private-key"
```

---

## 4. Instalación y Puesta en Marcha Local

Sigue estos pasos para instalar y ejecutar ambos servidores en paralelo en tu entorno local:

### Paso 1: Levantar el Servidor Backend (API Express)
1. Abre tu terminal y navega hasta la carpeta del backend:
   ```bash
   cd backend
   ```
2. Instala las dependencias necesarias:
   ```bash
   npm install
   ```
3. Ejecuta el servidor Node.js:
   ```bash
   node server.js
   ```
   *(Deberás visualizar el mensaje indicando que el servidor corre en el puerto 4000 y que la inicialización del SDK de MercadoPago fue exitosa)*.

### Paso 2: Levantar el Frontend (React + Vite)
1. Abre una nueva consola o pestaña de terminal en el directorio raíz del proyecto.
2. Instala las dependencias del cliente:
   ```bash
   npm install
   ```
3. Inicia el servidor de desarrollo de Vite:
   ```bash
   npm run dev
   ```
4. Abre tu navegador e ingresa a: `http://localhost:5173/`

---

## 5. Características Clave Implementadas

1.  **Pasarela de Pago Segura (MercadoPago Checkout Pro):**  
    Integración directa del backend con la API de MercadoPago para la creación dinámica de preferencias de pago, asegurando la redirección del cliente a un portal seguro para realizar la transacción y la posterior devolución a las URLs de retorno correspondientes.
2.  **Persistencia Transaccional de Órdenes:**  
    Implementación en el componente `CheckoutResult.jsx` de un hook de escucha asíncrono que almacena los datos de la compra (detalles del carrito, total acumulado, preferencia de pago, fecha de registro y datos del cliente) directamente en la colección `orders` de Firestore al confirmarse el estado exitoso de la transacción. Cuenta con validación contra escrituras redundantes o duplicadas por recarga de página.
3.  **Responsividad Móvil Optimizada:**  
    Estructuras CSS basadas en Grids y Flexbox flexibles ajustadas para evitar desbordamientos horizontales (`overflow-x`). El menú de navegación (Drawer colapsable) y todos los botones de acción primarios de comercio electrónico están adaptados para cumplir con las dimensiones recomendadas de áreas táctiles en dispositivos móviles (mínimo 44px x 44px).
4.  **Manual de Cuidados Minimalista y Técnico:**  
    Sección de consulta para el cuidado de mascotas dotada de una jerarquía visual limpia y sobria. Contiene tarjetas de lectura estructurada, alertas de seguridad de bajo contraste y una galería de infografías técnica conectada a un lightbox modal interactivo con desenfoque de fondo.
5.  **Seguridad y Validación Server-Side:**  
    El servidor backend se conecta mediante `firebase-admin` a Firestore para validar de manera estricta la existencia y los precios reales de los productos añadidos al carrito antes de generar la preferencia de pago, previniendo alteraciones de precio del lado del cliente. Asimismo, cuenta con Control de Acceso Basado en Roles (RBAC) validando el atributo `role: "admin"` en la base de datos, asegurando la integridad del sistema y previniendo el acceso no autorizado.
