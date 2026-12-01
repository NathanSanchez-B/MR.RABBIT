import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AdminRoute from './components/AdminRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import { Toaster } from '@/components/ui/sonner';

// Página principal cargada de inmediato
import Home from './pages/Home';

// Rutas secundarias, legales y administrativas con carga diferida (Code Splitting)
const Catalog = lazy(() => import('./pages/Catalog'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CareGuide = lazy(() => import('./pages/CareGuide'));
const About = lazy(() => import('./pages/About'));
const Wholesale = lazy(() => import('./pages/Wholesale'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const MyOrders = lazy(() => import('./pages/MyOrders'));
const CheckoutResult = lazy(() => import('./pages/CheckoutResult'));
const AdminInventory = lazy(() => import('./pages/AdminInventory'));
const AdminOrders = lazy(() => import('./pages/AdminOrders'));
const NotFound = lazy(() => import('./pages/NotFound'));
const PrivacyPolicy = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicy }))
);
const TermsAndConditions = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsAndConditions }))
);
const ShippingPolicy = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.ShippingPolicy }))
);
const ReturnsPolicy = lazy(() =>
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
          {/* Estructura base del Layout */}
          <Navbar />

          <AppRoutes />

          <Footer />
          <WhatsAppButton />
          <Toaster richColors position="top-right" />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
