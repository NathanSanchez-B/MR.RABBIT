import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Protege rutas de administración: solo renderiza los hijos si user?.role === 'admin'.
 * Nota: es una barrera de UX; la seguridad real vive en firestore.rules.
 */
function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="admin-loading-container">
        <p>Verificando permisos...</p>
      </main>
    );
  }

  if (user?.role !== 'admin') {
    const redirect = encodeURIComponent(location.pathname.replace(/^\//, ''));
    return (
      <main className="admin-loading-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Acceso denegado</h2>
        <p>Necesitas una cuenta de administrador para ver esta sección.</p>
        {!user && <Link to={`/login?redirect=${redirect}`}>Iniciar sesión</Link>}
        {user && <Link to="/catalogo">Volver al catálogo</Link>}
      </main>
    );
  }

  return children;
}

export default AdminRoute;
