import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import AdminRoute from './components/AdminRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import { Toaster } from '@/components/ui/sonner';

// Páginas
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import CartPage from './pages/CartPage';
import CareGuide from './pages/CareGuide';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminInventory from './pages/AdminInventory';
import AdminOrders from './pages/AdminOrders';
import CheckoutResult from './pages/CheckoutResult';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          {/* Estructura base del Layout */}
          <Navbar />
          
          <div className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/quienes-somos" element={<About />} />
              <Route path="/catalogo" element={<Catalog />} />
              <Route path="/producto/:id" element={<ProductDetail />} />
              <Route path="/carrito" element={<CartPage />} />
              <Route path="/cuidados" element={<CareGuide />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Register />} />
              <Route path="/admin/inventario" element={<AdminRoute><AdminInventory /></AdminRoute>} />
              <Route path="/admin/pedidos" element={<AdminRoute><AdminOrders /></AdminRoute>} />
              
              {/* Resultados de pago (MercadoPago) */}
              <Route path="/pago/exito" element={<CheckoutResult />} />
              <Route path="/pago/fallo" element={<CheckoutResult />} />
              <Route path="/pago/pendiente" element={<CheckoutResult />} />
            </Routes>
          </div>

          <Footer />
          <WhatsAppButton />
          <Toaster richColors position="top-right" />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
