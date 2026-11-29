# PROJECT_STATUS — MR. RABBIT

> Diagnóstico de solo lectura · 2026-10-26 · Herramientas: repomix 1.18.1, semgrep 1.182.1, npm audit, ESLint (configuración del repo)
> No se modificó código fuente. Únicos cambios: `.gitignore` (+`repomix-output.*`) y este archivo.

---

## 1. Arquitectura y stack

| Capa | Tecnología | Notas |
|---|---|---|
| Frontend | React 19.2 + Vite 8, JS (sin TypeScript), React Router 7, Tailwind CSS v4 + `shadcn/ui` (New York, JS) | SPA en Firebase Hosting (`dist/`) |
| Estado | Context API: `AuthContext` (usuario + rol), `CartContext` (carrito en localStorage con soporte de `cartItemId`, `freeShipping` y `selectedOptions` para paquetes) | Sin caché de datos remotos; cada página lee Firestore por su cuenta |
| Datos | Firebase Auth (solo Google), Firestore (`products`, `orders`, `users`), Cloudinary (imágenes con subida firmada) | `firestore.rules` versionado en la raíz (pendiente `storage.rules` si se usa Firebase Storage) |
| Backend | Express 5 (`backend/server.js`, CJS) + helmet, cors, rate-limit, zod, firebase-admin, MercadoPago SDK v3 | Endpoints: `GET /api/status`, `POST /api/checkout`, `POST /api/cloudinary/sign`, `POST /webhook` |
| Pagos | MercadoPago Checkout Pro (redirección a `init_point`) | Entrega: solo “Retiro en Tienda” |
| Calidad | ESLint 10 · **0 tests** · sin CI | 3 commits en el historial |

**Flujo de datos actual (checkout blindado en Fase 2):**

```mermaid
sequenceDiagram
  participant C as Cliente (SPA)
  participant B as Backend Express
  participant F as Firestore
  participant MP as MercadoPago
  C->>B: POST /api/checkout {items} + Authorization: Bearer <idToken>
  B->>F: verifica token, lee precio/stock/isActive y crea orden "pendiente"
  B->>MP: crea preferencia (external_reference = orderId)
  B-->>C: {orderId, preferenceId, init_point}
  C->>MP: paga
  MP->>B: POST /webhook (firma HMAC x-signature)
  B->>MP: Payment.get(paymentId)
  B->>F: transacción: status "pagado" + descuento de stock
  MP-->>C: redirige a /pago/exito?external_reference=orderId
  C->>F: getDoc(orders/orderId) (solo lectura) y limpia carrito
```

Tamaño: ~6.3k líneas (≈3.3k de CSS). Páginas grandes: `AdminInventory.jsx` (417), `Catalog.jsx` (336).

---

## 2. Hallazgos de seguridad

### 2.1 Semgrep (p/default, javascript, react, nodejs, expressjs, secrets, owasp-top-ten; 41 archivos)

| Severidad | Regla | Ubicación | Valoración |
|---|---|---|---|
| INFO | `express-check-csurf-middleware-usage` | `backend/server.js:20` | Riesgo bajo: la API no usa cookies. Aun así, `credentials: true` en CORS sobra y conviene quitarlo. |

Semgrep no encontró secretos, XSS ni inyecciones. **Ojo: las reglas de la comunidad no detectan fallos de lógica de negocio.** Los fallos graves de abajo salen de revisar el código a mano.

### 2.2 Revisión manual — CRÍTICOS (Resueltos en Fase 2)

1. ✅ **[RESUELTO] Cualquiera podía crear órdenes “pagadas” desde el cliente.** `CheckoutResult.jsx` ahora es de solo lectura (`getDoc`) y solo limpia el carrito; la orden se crea en `/api/checkout` con estado `'pendiente'` y pasa a `'pagado'` únicamente en `/webhook` tras consultar el pago real en MercadoPago.
2. ✅ **[RESUELTO] El webhook no hacía nada y dejaba pasar todo si faltaba el secreto.** `/webhook` ahora exige `MERCADOPAGO_WEBHOOK_SECRET`, valida el HMAC-SHA256 con `crypto.timingSafeEqual`, consulta `Payment.get` en MercadoPago y liquida la orden + descuenta stock en una transacción idempotente de Firestore.
3. ✅ **[RESUELTO] `/admin/pedidos` no comprobaba el rol.** Se creó `<AdminRoute>` en `src/components/AdminRoute.jsx` y se aplicó tanto a `/admin/inventario` como a `/admin/pedidos` en `src/App.jsx`, respaldado por `firestore.rules`.
4. ✅ **[RESUELTO] El rol se podía escalar si las reglas lo permitían.** `firestore.rules` obliga a crear `users/{uid}` con `role == 'customer'` e impide modificar o eliminar `role` desde el cliente.
5. ✅ **[RESUELTO] `/api/checkout` sin autenticación.** Ahora exige `Authorization: Bearer <idToken>` verificado con `getAuth().verifyIdToken()`, agrupa ítems duplicados y valida existencia, `isActive === true`, `stock >= quantity` y `MAX_ITEM_QUANTITY`.

### 2.3 Revisión manual — ADVERTENCIAS

- ✅ **[RESUELTO] Preset de Cloudinary sin firma y escrito en el código:** reemplazado por subida firmada mediante `POST /api/cloudinary/sign` (requiere token Firebase + `role === 'admin'` en Firestore) hacia la carpeta `mr-rabbit/products`.
- ⚠️ **El checkout y la firma de Cloudinary requieren variables en local:** completar `backend/.env` con `FIREBASE_PROJECT_ID / CLIENT_EMAIL / PRIVATE_KEY`, `MERCADOPAGO_WEBHOOK_SECRET` y `CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET` (ver `backend/.env.example`).
- ✅ **[RESUELTO]** `process.on('uncaughtException')` ahora registra el error y termina el proceso con `process.exit(1)`.
- ✅ **[RESUELTO]** Zod 4: se usa `parseResult.error.issues`.
- ✅ **[RESUELTO]** `MOCK_PRODUCTS` quedó restringido exclusivamente a desarrollo (`import.meta.env.DEV`) en `Catalog.jsx` y `ProductDetail.jsx`, y `ProductDetail.jsx` bloquea productos con `isActive !== true`.

### 2.4 Dependencias (`npm audit --omit=dev`)

| Paquete | Crit | High | Mod | Relevantes |
|---|---|---|---|---|
| Frontend | 1 | 5 | 2 | `websocket-driver` (crit), `react-router` ≤7.18.1 open redirect, `firebase`/`@firebase/firestore`, `@grpc/grpc-js` |
| Backend | 1 | 5 | 8 | `proxy-addr` (crit, IP spoofing), `body-parser` DoS, `zod` <4.6.6 (directa), `ip-address`, `brace-expansion`, `@grpc/grpc-js` |

Todas tienen corrección disponible.

### 2.5 ESLint (38 problemas)

- 32 son ruido de configuración: `backend/server.js` se analiza con globales de navegador (`no-undef` en `require`, `process`…).
- 6 son reales: 3× `set-state-in-effect` (CartContext, AdminInventory, Catalog), 2× `only-export-components` (contextos), 1× `exhaustive-deps` (CheckoutResult).
- `node_modules/.bin/eslint` da **“Permiso denegado”**: los binarios no tienen permiso de ejecución (los archivos del proyecto están en `-rw-rw-rw-`). `npm run lint` no funciona hasta reinstalar.

---

## 3. Estado UI/UX (Actualizado en Fase 3A, 3B y 3C)

**Situación actual:** Migrado a **Tailwind CSS v4 (`@tailwindcss/vite`) + `shadcn/ui` (modo JS)** con el color primario de marca (`--primary: #8e22bb`) y eliminación de overrides con `!important` en `src/index.css`.

- **Fase 3A (Base & Admin):** Instaladas primitivas `Button`, `Dialog`, `AlertDialog`, `Table`, `Badge`, `Input`, `Select`, `Label`, `Checkbox` y `Sonner` (`<Toaster />` en `App.jsx`). Refactorizados `AdminInventory.jsx` y `AdminOrders.jsx` eliminando `alert()` y `confirm()` nativos.
- **Fase 3B (Novedades, Promociones, Envío Gratis y Paquetes Configurables):**
  - `CartContext.jsx` genera `cartItemId` por producto + `selectedOptions` ordenadas, persiste `freeShipping` y valida el tope de stock acumulado por `productId`.
  - `backend/server.js` (`/api/checkout` y `/webhook`) valida `selectedOptions` contra `productData.bundleOptions` cuando `isBundle === true`, guarda `freeShipping` y `selectedOptions` en la orden y descuenta stock agrupado por `productId`.
  - `AdminInventory.jsx` soporta creación y edición de productos, flags `isNew`, `isPromo`, `freeShipping`, `isBundle` y constructor dinámico de `bundleOptions`. `AdminOrders.jsx` muestra las opciones elegidas por paquete.
- **Fase 3C (Rediseño Tienda Pública):**
  - `Navbar.jsx` estructurada en las 5 pestañas solicitadas: **1. Inicio**, **2. Quiénes somos**, **3. Catálogo** (desplegable por categorías), **4. Cuidados** (desplegable Conejos y Cuyos) y **5. Dudas por WhatsApp**, más `WhatsAppButton.jsx` flotante discreto en vistas públicas.
  - `Home.jsx` estructurada en las 5 secciones exactas: **1. Portada/Hero** (con slot `#mr-rabbit-hero-scene`), **2. Novedades**, **3. Comparativa de Conejinas (Clásica, Especial, Premium) + Paquetes con Envío Gratis**, **4. Promociones** y **5. Explorar por Categoría**.
  - `ProductDetail.jsx`, `CartPage.jsx` y `Catalog.jsx` actualizados con selectores de paquetes (`<Select>`), bloqueo hasta completar opciones, badges comerciales y filtro `?categoria=`.
  - Creada `About.jsx` (`/quienes-somos`) y rediseñada `CareGuide.jsx` (`/cuidados?especie=conejos|cuyos`).

---

## 4. Higiene del repositorio

- `.gitignore` → `*firebase*.json` también ignora **`firebase.json`** (configuración de hosting sin versionar). `.vscode/*` ignora `.vscode/mcp.json`.
- `.firebase/hosting.*.cache` está versionado y modificado; debería ignorarse.
- Sobra el archivo vacío `npx` en la raíz y el directorio vacío `mi-proyecto/`. `package.json` se llama `"mi-proyecto"`.
- `backend/package.json` no tiene script `start`/`dev`.
- El README está desactualizado: dice React 18 y login con email/password; en realidad es React 19 y solo Google.
- `public/robots.txt` y `public/sitemap.xml` están sin commitear.

---

## 5. Recomendaciones priorizadas (antes de programar hoy)

### P0 — Bloqueantes (seguridad y dinero)
1. ✅ **[COMPLETADO] Mover la creación de órdenes al backend.** `/api/checkout` crea la orden como `'pendiente'` y pasa su ID en `external_reference`. `/webhook` consulta `Payment.get`, verifica `status === 'approved'`, moneda `MXN` y monto, marca la orden como `'pagado'` y descuenta stock en transacción. `CheckoutResult` solo lee el estado.
2. ✅ **[COMPLETADO] Versionar y endurecer `firestore.rules`:** `orders` sin escritura desde cliente y lectura solo para dueño o admin; `users/{uid}` solo se crea con `role == 'customer'` y sin modificar `role`; `products` lectura pública y escritura solo admin.
3. ✅ **[COMPLETADO] Autenticar `/api/checkout`** con `Authorization: Bearer <idToken>` + `getAuth().verifyIdToken`. Valida `isActive === true`, `stock >= quantity` y `MAX_ITEM_QUANTITY`.
4. ✅ **[COMPLETADO] Webhook que rechace por defecto:** exige `MERCADOPAGO_WEBHOOK_SECRET` y verifica la firma HMAC con `crypto.timingSafeEqual`.
5. ⚠️ **[ACCIÓN MANUAL EN ENTORNO] Completar `backend/.env`** con las credenciales de Firebase Admin (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`), `MERCADOPAGO_WEBHOOK_SECRET` y Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`). Plantilla actualizada en `backend/.env.example`.
6. ⏳ **`npm audit fix` en frontend y backend** (pendiente si se decide actualizar dependencias con cambios mayores).

### P1 — Correcciones antes de nuevas funcionalidades
7. ✅ **[COMPLETADO]** Crear `<AdminRoute>` común que verifica el rol y aplicarlo en `/admin/inventario` y `/admin/pedidos`.
8. ✅ **[COMPLETADO]** Cambiar Cloudinary a subida firmada (`POST /api/cloudinary/sign` protegido con token y rol admin).
9. ✅ **[COMPLETADO]** Limitar el fallback `MOCK_PRODUCTS` a `import.meta.env.DEV` y bloquear productos con `isActive === false` en `ProductDetail.jsx`.
10. ✅ **[COMPLETADO]** `CartContext`: usa inicializador perezoso en `useState`, guarda `stock`, `freeShipping`, `selectedOptions` y `cartItemId`, y valida el tope de stock tanto en `addToCart` como en `updateQuantity`.
11. ✅ **[COMPLETADO]** `Login`: respeta `?redirect=` validando que sea una ruta interna relativa segura.
12. ✅ **[COMPLETADO]** Permisos de `.bin` corregidos y bloque ESLint con `globals.node` para `backend/` (`npm run lint` en 0 errores).
13. ✅ **[COMPLETADO]** `.gitignore` corregido (`*-adminsdk-*.json`, permite `firebase.json` y `.vscode/mcp.json`, ignora `.firebase/`) y archivo `npx` eliminado.

### P2 — Calidad y diseño
14. ✅ **[COMPLETADO]** Sistema de diseño: tokens → Tailwind v4 → `shadcn/ui` en Admin (`AdminInventory`, `AdminOrders`) y Tienda Pública (`Navbar`, `Home`, `Catalog`, `ProductDetail`, `CartPage`, `About`, `CareGuide`). Sustituidos `alert()`/`confirm()` por toasts (`Sonner`) y `AlertDialog`.
15. ⏳ Tests mínimos: Vitest para `CartContext` y supertest para `/api/checkout` y `/webhook`.
16. ⏳ Guardar los logs de inventario en Firestore. Ahora viven en el estado local y se pierden al recargar; además el `setLogs` dentro de `runTransaction` se repite si la transacción reintenta.
17. ✅ **[COMPLETADO PARCIAL]** Backend: scripts `start`/`dev` añadidos, `process.exit(1)` en `uncaughtException` y `.issues` de Zod aplicado. (Pendiente dividir `server.js` en rutas y servicios).
18. ⏳ Actualizar el README.
