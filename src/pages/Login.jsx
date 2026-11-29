import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import logo from '../assets/Logo.png';
import './Login.css';

// Solo rutas internas relativas: segmentos [A-Za-z0-9_-] separados por una única "/".
// Rechaza esquemas (https:), dominios protocol-relative (//evil.com), "\", "..", query y hash.
const SAFE_REDIRECT_PATTERN = /^\/?[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\/?$/;

function getSafeRedirect(rawRedirect) {
  if (typeof rawRedirect !== 'string' || rawRedirect.length > 200) return null;
  if (!SAFE_REDIRECT_PATTERN.test(rawRedirect)) return null;
  const path = `/${rawRedirect.replace(/^\//, '')}`;
  return path === '/login' ? null : path;
}

function Login() {
  const { user, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = getSafeRedirect(searchParams.get('redirect'));

  // Navega cuando AuthContext ya resolvió el perfil (incluido el rol desde Firestore).
  // También cubre a un usuario que ya tenía sesión y entra a /login?redirect=...
  useEffect(() => {
    if (!user) return;
    const fallback = user.role === 'admin' ? '/admin/inventario' : '/catalogo';
    navigate(redirectTo || fallback, { replace: true });
  }, [user, redirectTo, navigate]);

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      await loginWithGoogle();
      // La redirección la hace el efecto de arriba cuando `user` se actualiza.
    } catch (err) {
      console.error("Error en autenticación con Google:", err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(`Error de Autenticación (${err.code || 'código desconocido'}): ${err.message}`);
      }
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-container">
      <div className="login-card">
        <div className="login-brand-header">
          <img src={logo} alt="MR. RABBIT Logo" style={{ height: '64px', width: 'auto', filter: 'invert(1)' }} />
          <h2>MR. RABBIT</h2>
        </div>
        
        <p className="login-subtitle">Ingresa a la tienda digital especializada para conejos, cobayas y hámsteres</p>
        
        {error && <div className="login-error-msg">{error}</div>}

        <div className="login-actions-container">
          <button 
            type="button" 
            className="btn-google-login" 
            onClick={handleGoogleLogin} 
            disabled={isSubmitting}
          >
            <svg className="google-icon" viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            <span>{isSubmitting ? 'Conectando...' : 'Iniciar sesión con Google'}</span>
          </button>
        </div>
      </div>
    </main>
  );
}

export default Login;
