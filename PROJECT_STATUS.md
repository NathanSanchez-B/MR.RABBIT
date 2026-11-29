# PROJECT_STATUS — MR. RABBIT

> Diagnóstico de solo lectura · 2026-10-26 · Herramientas: repomix 1.18.1, semgrep 1.182.1, npm audit, ESLint (configuración del repo)
> No se modificó código fuente. Únicos cambios: `.gitignore` (+`repomix-output.*`) y este archivo.

---

## 1. Arquitectura y stack

| Capa | Tecnología | Notas |
|---|---|---|
| Frontend | React 19.2 + Vite 8, JS (sin TypeScript), React Router 7, framer-motion (solo en Home) | SPA en Firebase Hosting (`dist/`) |
| Estado | Context API: `AuthContext` (usuario + rol), `CartContext` (carrito en localStorage) | Sin caché de datos remotos; cada página lee Firestore por su cuenta |
| Datos | Firebase Auth (solo Google), Firestore (`products`, `orders`, `users`), Cloudinary (imágenes) | **No hay `firestore.rules` ni `storage.rules` en el repo** |
| Backend | Express 5 (un único `backend/server.js`, CJS) + helmet, cors, rate-limit, zod, firebase-admin, MercadoPago SDK v3 | Endpoints: `GET /api/status`, `POST /api/checkout`, `POST /webhook` |
| Pagos | MercadoPago Checkout Pro (redirección a `init_point`) | Entrega: solo “Retiro en Tienda” |
| Calidad | ESLint 10 · **0 tests** · sin CI | 3 commits en el historial |

**Flujo de datos actual (checkout):**

```mermaid
sequenceDiagram
  participant C as Cliente (SPA)
  participant B as Backend Express
  participant F as Firestore
  participant MP as MercadoPago
  C->>B: POST /api/checkout {items, userId} (sin token)
  B->>F: lee precio de cada producto
  B->>MP: crea preferencia
  B-->>C: init_point
  C->>MP: paga
  MP-->>C: redirige a /pago/exito
  C->>F: addDoc(orders, status "pagado") desde el NAVEGADOR
  MP->>B: POST /webhook (responde 200 y no hace nada)
```

Tamaño: ~6.3k líneas (≈3.3k de CSS). Páginas grandes: `AdminInventory.jsx` (417), `Catalog.jsx` (336).

---

## 2. Hallazgos de seguridad

### 2.1 Semgrep (p/default, javascript, react, nodejs, expressjs, secrets, owasp-top-ten; 41 archivos)

| Severidad | Regla | Ubicación | Valoración |
|---|---|---|---|
| INFO | `express-check-csurf-middleware-usage` | `backend/server.js:20` | Riesgo bajo: la API no usa cookies. Aun así, `credentials: true` en CORS sobra y conviene quitarlo. |

Semgrep no encontró secretos, XSS ni inyecciones. **Ojo: las reglas de la comunidad no detectan fallos de lógica de negocio.** Los fallos graves de abajo salen de revisar el código a mano.

### 2.2 Revisión manual — CRÍTICOS

1. **Cualquiera puede crear órdenes “pagadas” desde el cliente.** `CheckoutResult.jsx` (L23-69) escribe en `orders` con `status: 'pagado'` con solo entrar a `/pago/exito` con algo en el carrito. No se verifica el pago con MercadoPago. El `total` viene del parámetro `amount` de la URL o, si no está, de los precios del localStorage, que el usuario puede manipular.
2. **El webhook no hace nada y deja pasar todo si falta el secreto.** `server.js` L205-219: si `MERCADOPAGO_WEBHOOK_SECRET` no existe, acepta cualquier petición. Ese secreto **no está en `backend/.env`**. La comparación del HMAC no es de tiempo constante (`===` en lugar de `crypto.timingSafeEqual`). La firma se arma con `req.body.data.id`; hay que confirmar en la documentación de MP si debe ser el `data.id` del query string.
3. **`/admin/pedidos` no comprueba el rol.** `AdminOrders.jsx` hace `getDocs(collection(db,'orders'))` para cualquier visitante. La única barrera son las reglas de Firestore, que **no están versionadas** y no se pueden auditar desde aquí.
4. **El rol se puede escalar si las reglas lo permiten.** `AuthContext.jsx` L39-49 crea `users/{uid}` desde el cliente. Si las reglas dejan que el usuario escriba su propio documento, puede ponerse `role: 'admin'`. `AdminInventory` y la `Navbar` solo protegen la ruta en el cliente.
5. **`/api/checkout` sin autenticación.** El `userId` lo manda el cliente y no se verifica ningún Firebase ID token. Tampoco se comprueba `stock` ni `isActive`, ni hay un máximo de `quantity`.

### 2.3 Revisión manual — ADVERTENCIAS

- **Preset de Cloudinary sin firma y escrito en el código** (`AdminInventory.jsx` L100-101: `mr_rabbit_preset`, cloud `dtslotgcx`). Cualquiera puede subir archivos a esa cuenta.
- **El checkout no funciona en local:** `backend/.env` no tiene `FIREBASE_PROJECT_ID / CLIENT_EMAIL / PRIVATE_KEY`, así que se ejecuta `admin.initializeApp()` sin credenciales y las lecturas de Firestore fallan fuera de GCP.
- `process.on('uncaughtException')` registra el error pero no termina el proceso, que sigue corriendo en un estado inconsistente.
- Zod 4: `parseResult.error.errors` probablemente sea `undefined` (en v4 se usa `.issues`).
- Si Firestore falla, Catalog y ProductDetail muestran `MOCK_PRODUCTS`. Esos productos se pueden añadir al carrito, pero el checkout los rechaza (“Producto no encontrado”). ProductDetail además muestra productos inactivos.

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

## 3. Estado UI/UX

**Situación:** CSS plano por página (14 archivos), sin Tailwind ni librería de componentes. Hay 13 tokens en `:root` (`index.css`), pero conviven con **260 colores escritos a mano (71 distintos)**.

| Problema | Evidencia | Qué estandarizar |
|---|---|---|
| Botones duplicados | 22 clases `.btn-*` distintas en 9 archivos | Un solo `Button` con variantes (primary/secondary/destructive/ghost) |
| Overrides globales con `!important` | `index.css` fuerza `.card, .login-card, .table-responsive…` | Componente `Card` y eliminar los `!important` |
| Estilos inline | CheckoutResult, Footer, Navbar, Login, AdminInventory, CartPage | Mover a clases o tokens |
| Feedback con `alert()`/`confirm()` | 10 usos (carrito, admin, checkout) | Toast (Sonner) + `AlertDialog` |
| Modal de admin hecho a mano | Sin trampa de foco, sin Esc, sin `role="dialog"` | `Dialog` |
| Tablas de admin | Markup propio + CSS (709 líneas en `AdminInventory.css`) | `Table`, `Badge`, `Input`, `Select`, `Label` |
| Accesibilidad | Solo 4 atributos `aria-*/role` en todo `src/` | Primitivas Radix (accesibles por defecto) |
| Responsive irregular | `CheckoutResult.css`, `Login.css`, `Footer.css` sin `@media` | Breakpoints comunes |
| Fuentes | `Outfit` (Google Fonts) + `EDO.ttf` local | Definir una escala tipográfica en tokens |

**Encaje con shadcn/ui:** requiere Tailwind y alias `@/`. Funciona con JS (`components.json` → `"tsx": false`). Conviene migrar por partes: primero los tokens (`--accent: #8e22bb` → `--primary`), después las primitivas del admin (Dialog, Table, Button, Input, Sonner) y al final las páginas públicas. Los `!important` de `index.css` chocarán con Tailwind, así que hay que quitarlos antes.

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
1. **Mover la creación de órdenes al backend.** El webhook debe consultar el pago en MP (`Payment.get(data.id)`), comprobar `status === 'approved'` y el monto contra lo calculado en el servidor, y crear `orders` con firebase-admin. `CheckoutResult` solo debe *leer* el estado. Crear la orden como `pending` en `/api/checkout` y usar el `orderId` como `external_reference`.
2. **Versionar y endurecer `firestore.rules`:** `orders` solo se crea desde el servidor y la lee su dueño o un admin; los usuarios no pueden escribir `role`; `products` solo lo escribe un admin. Mejor guardar el rol en *custom claims* que en un documento.
3. **Autenticar `/api/checkout`** con `Authorization: Bearer <idToken>` + `admin.auth().verifyIdToken`. Validar `isActive`, `stock` y un máximo de `quantity`.
4. **Webhook que rechace por defecto:** exigir `MERCADOPAGO_WEBHOOK_SECRET` en producción y usar `timingSafeEqual`.
5. **Completar `backend/.env`** con las credenciales de Firebase Admin y el secreto del webhook.
6. **`npm audit fix` en frontend y backend** (dos críticas; open redirect en react-router; zod directa).

### P1 — Correcciones antes de nuevas funcionalidades
7. Crear un `<AdminRoute>` común que verifique el rol y aplicarlo en `/admin/*`, incluido **AdminOrders**.
8. Cambiar Cloudinary a subida firmada, con la firma generada en el backend.
9. Quitar el fallback `MOCK_PRODUCTS` en producción y filtrar `isActive` en ProductDetail.
10. `CartContext`: usar un inicializador perezoso en `useState` en lugar del efecto de carga. El botón “+” del carrito debe respetar el stock.
11. `Login`: respetar `?redirect=carrito`.
12. Reinstalar dependencias (`rm -rf node_modules && npm ci`) para arreglar los permisos de `.bin`. Añadir un bloque ESLint con `globals.node` para `backend/` y dejar el lint en 0.
13. Arreglar el `.gitignore` (acotar a `*-adminsdk-*.json`, permitir `firebase.json` y `.vscode/mcp.json`, ignorar `.firebase/`). Borrar `npx` y `mi-proyecto/`.

### P2 — Calidad y diseño
14. Sistema de diseño: tokens → Tailwind v4 → shadcn por partes (empezar por el admin). Sustituir `alert()` por toasts.
15. Tests mínimos: Vitest para `CartContext` y supertest para `/api/checkout` y `/webhook`.
16. Guardar los logs de inventario en Firestore. Ahora viven en el estado local y se pierden al recargar; además el `setLogs` dentro de `runTransaction` se repite si la transacción reintenta.
17. Backend: `start` script, terminar el proceso en `uncaughtException`, usar `.issues` de Zod, dividir `server.js` en rutas y servicios.
18. Actualizar el README.
