import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ShieldCheckIcon, AlertCircleIcon, ArrowLeftIcon } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import logo from '../assets/logo.png';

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
      console.error('Error en autenticación con Google:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(`Error de Autenticación (${err.code || 'código desconocido'}): ${err.message}`);
      }
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-5xl flex-col items-center justify-center px-4 py-14 pb-24 sm:px-6">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 sm:p-10 shadow-sm text-center space-y-6">
        <div className="flex flex-col items-center gap-3">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-zinc-950 p-2.5 shadow-md">
            <img
              src={logo}
              alt="MR. RABBIT Logo"
              className="h-full w-auto object-contain"
            />
          </div>
          <Badge className="bg-purple-100 text-primary hover:bg-purple-100 font-bold">
            Nutrición Especializada
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 m-0">
            MR. RABBIT
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed m-0">
            Ingresa a tu cuenta para gestionar tus pedidos de Conejina, henos selectos y paquetes con
            envío gratis para conejos y cuyos.
          </p>
        </div>

        {redirectTo && (
          <div className="rounded-xl border border-purple-200 bg-purple-50/60 px-3.5 py-2.5 text-xs font-medium text-purple-950">
            Inicia sesión para continuar hacia <strong>{redirectTo}</strong>.
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-left text-xs text-rose-900">
            <AlertCircleIcon className="size-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-3 pt-1">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleGoogleLogin}
            disabled={isSubmitting}
            className="w-full rounded-xl border-zinc-300 bg-white font-bold text-zinc-900 hover:bg-zinc-50 gap-3 h-12"
          >
            <svg
              className="size-5 shrink-0"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            <span>{isSubmitting ? 'Conectando...' : 'Continuar con Google'}</span>
          </Button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 pt-1">
            <ShieldCheckIcon className="size-3.5 text-primary" />
            <span>Acceso seguro respaldado por Firebase Authentication</span>
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-100">
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-primary no-underline"
          >
            <ArrowLeftIcon className="size-3.5" />
            Volver al catálogo
          </Link>
        </div>
      </div>
    </main>
  );
}

export default Login;
