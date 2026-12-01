import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AdminRoute from './components/AdminRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import CookieBanner from './components/CookieBanner';
import { Toaster } from '@/components/ui/sonner';
import { clearChunkReloadMarker, tryAutoReloadOnChunkError } from './utils/chunkReload';

// Página principal cargada de inmediato
import Home from './pages/Home';

/**
 * Envuelve React.lazy para recargar silenciosamente una sola vez si un chunk con hash viejo
 * dejó de existir tras un nuevo despliegue en Firebase Hosting.
 */
function lazyWithRetry(importer) {
  return lazy(() =>
    importer()
      .then((module) => {
        clearChunkReloadMarker();
        return module;
      })
      .catch((error) => {
        if (tryAutoReloadOnChunkError(error)) {
          // Mantener Suspense en estado de carga mientras el navegador completa window.location.reload()
          return new Promise(() => {});
        }
        throw error;
      })
  );
}

// Rutas secundarias, legales y administrativas con carga diferida (Code Splitting)
const Catalog = lazyWithRetry(() => import('./pages/Catalog'));
const ProductDetail = lazyWithRetry(() => import('./pages/ProductDetail'));
const CartPage = lazyWithRetry(() => import('./pages/CartPage'));
const CareGuide = lazyWithRetry(() => import('./pages/CareGuide'));
const About = lazyWithRetry(() => import('./pages/About'));
const Wholesale = lazyWithRetry(() => import('./pages/Wholesale'));
const Login = lazyWithRetry(() => import('./pages/Login'));
const Register = lazyWithRetry(() => import('./pages/Register'));
const MyOrders = lazyWithRetry(() => import('./pages/MyOrders'));
const CheckoutResult = lazyWithRetry(() => import('./pages/CheckoutResult'));
const AdminInventory = lazyWithRetry(() => import('./pages/AdminInventory'));
const AdminOrders = lazyWithRetry(() => import('./pages/AdminOrders'));
const NotFound = lazyWithRetry(() => import('./pages/NotFound'));
const PrivacyPolicy = lazyWithRetry(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicy }))
);
const TermsAndConditions = lazyWithRetry(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsAndConditions }))
);
const ShippingPolicy = lazyWithRetry(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.ShippingPolicy }))
);
const ReturnsPolicy = lazyWithRetry(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.ReturnsPolicy }))
);

import './App.css';

function RouteLoader() {
  return (
    <main className="min-h-[60vh] w-full flex flex-col items-center justify-center gap-3 px-4 py-16">
      <div className="size-8 rounded-full border-2 border-[#8e22bb]/20 border-t-[#8e22bb] animate-spin" />
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 m-0">
        Cargando vista...
      </p>
    </main>
  );
}

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      const element =
        document.getElementById(targetId) ||
        document.getElementById(decodeURIComponent(targetId));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return undefined;
      }
      const rafId = window.requestAnimationFrame(() => {
        const deferredElement =
          document.getElementById(targetId) ||
          document.getElementById(decodeURIComponent(targetId));
        if (deferredElement) {
          deferredElement.scrollIntoView({ behavior: 'smooth' });
        }
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [location.pathname, location.hash]);

  return null;
}

function AppRoutes() {
  const location = useLocation();

  return (
    <div className="main-content">
      <ErrorBoundary resetKey={location.pathname}>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/quienes-somos" element={<About />} />
            <Route path="/nosotros" element={<Navigate to="/quienes-somos" replace />} />
            <Route path="/mayoreo" element={<Wholesale />} />
            <Route path="/catalogo" element={<Catalog />} />
            <Route path="/producto/:id" element={<ProductDetail />} />
            <Route path="/carrito" element={<CartPage />} />
            <Route path="/cuidados" element={<CareGuide />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Register />} />
            <Route path="/mis-pedidos" element={<MyOrders />} />

            {/* Páginas legales y normativas (México: LFPDPPP / PROFECO / CFDI 4.0) */}
            <Route path="/aviso-de-privacidad" element={<PrivacyPolicy />} />
            <Route path="/terminos-y-condiciones" element={<TermsAndConditions />} />
            <Route path="/politica-de-envios" element={<ShippingPolicy />} />
            <Route path="/politica-de-devoluciones" element={<ReturnsPolicy />} />
            <Route
              path="/admin/inventario"
              element={
                <AdminRoute>
                  <AdminInventory />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/pedidos"
              element={
                <AdminRoute>
                  <AdminOrders />
                </AdminRoute>
              }
            />

            {/* Resultados de pago (MercadoPago) */}
            <Route path="/pago/exito" element={<CheckoutResult />} />
            <Route path="/pago/fallo" element={<CheckoutResult />} />
            <Route path="/pago/pendiente" element={<CheckoutResult />} />

            {/* Ruta 404 para enlaces inexistentes */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <ScrollToTop />
          {/* Estructura base del Layout */}
          <Navbar />

          <AppRoutes />

          <Footer />
          <CookieBanner />
          <WhatsAppButton />
          <Toaster richColors position="top-right" />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
