import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import logo from '../assets/Logo.png';
import './Navbar.css';

function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="main-header">
      <div className="nav-container">
        <NavLink to="/" className="brand-logo" onClick={() => setIsMobileMenuOpen(false)}>
          <img src={logo} alt="MR. RABBIT" style={{ height: '32px', width: 'auto' }} />
          <span className="logo-text">MR. RABBIT</span>
        </NavLink>

        {/* Backdrop overlay for mobile menu drawer */}
        {isMobileMenuOpen && (
          <div className="nav-overlay" onClick={() => setIsMobileMenuOpen(false)}></div>
        )}

        {/* Hamburger Menu Button */}
        <button
          className={`btn-hamburger ${isMobileMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Menú de navegación"
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
        
        <nav className={`nav-menu ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          <NavLink
            to="/"
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            end
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Inicio
          </NavLink>
          <NavLink
            to="/catalogo"
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Catálogo
          </NavLink>
          <NavLink
            to="/cuidados"
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Cuidados
          </NavLink>
          <NavLink
            to="/carrito"
            className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Carrito {cartCount > 0 && `(${cartCount})`}
          </NavLink>
          
          {user?.role === 'admin' && (
            <>
              <NavLink
                to="/admin/inventario"
                className={({ isActive }) => isActive ? 'nav-link active admin-link' : 'nav-link admin-link'}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Inventario
              </NavLink>
              <NavLink
                to="/admin/pedidos"
                className={({ isActive }) => isActive ? 'nav-link active admin-link' : 'nav-link admin-link'}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Pedidos
              </NavLink>
            </>
          )}

          {user ? (
            <div className="user-profile-menu">
              <span className="user-email">{user.email}</span>
              <button
                className="btn-logout"
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
              >
                Salir
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="btn-login-nav" onClick={() => setIsMobileMenuOpen(false)}>
              Ingresar
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;

