import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ShieldCheckIcon,
  AlertCircleIcon,
  ArrowLeftIcon,
  ExternalLinkIcon,
  MailIcon
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePageMeta } from '../hooks/usePageMeta';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import logo from '../assets/Logo.png';

// Solo rutas internas relativas: segmentos [A-Za-z0-9_-] separados por una única "/".
const SAFE_REDIRECT_PATTERN = /^\/?[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\/?$/;

function getSafeRedirect(rawRedirect) {
  if (typeof rawRedirect !== 'string' || rawRedirect.length > 200) return null;
  if (!SAFE_REDIRECT_PATTERN.test(rawRedirect)) return null;
  const path = `/${rawRedirect.replace(/^\//, '')}`;
  return path === '/login' ? null : path;
}

function detectEmbeddedWebView() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || navigator.vendor || '';
  return /(FBAN|FBAV|Instagram|TikTok|BytedanceWebview|musical_ly)/i.test(ua);
}

function formatAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos. Verifica tus datos o crea una cuenta.';
    case 'auth/email-already-in-use':
      return 'Este correo ya tiene una cuenta registrada. Cambia a "Iniciar sesión".';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/invalid-email':
      return 'Ingresa una dirección de correo electrónico válida.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos seguidos. Espera unos minutos antes de reintentar.';
    case 'auth/disallowed-useragent':
    case 'auth/operation-not-supported-in-this-environment':
      return 'Este navegador integrado bloquea el inicio con Google. Usa tu correo y contraseña abajo o abre esta página en Safari o Chrome.';
    case 'auth/popup-blocked':
      return 'Tu navegador bloqueó la ventana emergente de Google. Permite ventanas emergentes o ingresa con correo y contraseña.';
    default:
      return `Error de autenticación (${code || 'desconocido'}): ${err?.message || 'Inténtalo de nuevo.'}`;
  }
}

function Login() {
  const { user, loginWithGoogle, loginWithEmail, registerWithEmail } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [authMode, setAuthMode] = useState(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  usePageMeta({
    title: authMode === 'register' ? 'Crear Cuenta' : 'Iniciar Sesión',
    description:
      'Inicia sesión o crea tu cuenta en MR. RABBIT México para comprar alimento botánico para conejos y cuyos y consultar tus pedidos.',
    path: '/login'
  });

  const isInAppWebView = detectEmbeddedWebView();
  const redirectTo = getSafeRedirect(searchParams.get('redirect'));

  useEffect(() => {
    if (!user) return;
    const fallback = user.role === 'admin' ? '/admin/inventario' : '/catalogo';
    navigate(redirectTo || fallback, { replace: true });
  }, [user, redirectTo, navigate]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    if (authMode === 'register') {
      if (displayName.trim().length < 2) {
        setError('Ingresa tu nombre para crear tu cuenta.');
        return;
      }
      if (password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
      if (!acceptedPrivacy) {
        setError('Acepta el Aviso de Privacidad y los Términos y Condiciones para crear tu cuenta.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'register') {
        await registerWithEmail(cleanEmail, password, displayName);
      } else {
        await loginWithEmail(cleanEmail, password);
      }
    } catch (err) {
      console.error('Error en autenticación por correo:', err);
      setError(formatAuthError(err));
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      await loginWithGoogle();
    } catch (err) {
      console.error('Error en autenticación con Google:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(formatAuthError(err));
      }
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-5xl flex-col items-center justify-center px-4 py-14 pb-24 sm:px-6">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-7 sm:p-10 shadow-sm space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-zinc-950 p-2.5 shadow-md">
            <img src={logo} alt="MR. RABBIT Logo" className="h-full w-auto object-contain" />
          </div>
          <Badge className="bg-purple-100 text-primary hover:bg-purple-100 font-bold">
            Nutrición Especializada
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 m-0">
            MR. RABBIT
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed m-0">
            Ingresa o crea tu cuenta para completar tu compra y dar seguimiento a tus pedidos.
          </p>
        </div>

        {isInAppWebView && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-left text-xs text-amber-950 leading-relaxed">
            <ExternalLinkIcon className="size-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block mb-0.5">
                Navegador de red social detectado
              </strong>
              Si usas Google, abre esta página en <strong>Safari o Chrome</strong> (menú{' '}
              <strong>⋯</strong> arriba a la derecha), o ingresa aquí mismo con tu correo y
              contraseña.
            </div>
          </div>
        )}

        {redirectTo && (
          <div className="rounded-xl border border-purple-200 bg-purple-50/60 px-3.5 py-2.5 text-center text-xs font-medium text-purple-950">
            Inicia sesión para continuar hacia <strong>{redirectTo}</strong>.
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-left text-xs text-rose-900">
            <AlertCircleIcon className="size-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Selector Iniciar sesión / Crear cuenta */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setError('');
            }}
            className={`rounded-xl py-2 text-xs font-extrabold uppercase tracking-wider transition-colors ${
              authMode === 'login'
                ? 'bg-[#8e22bb] text-white'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setError('');
            }}
            className={`rounded-xl py-2 text-xs font-extrabold uppercase tracking-wider transition-colors ${
              authMode === 'register'
                ? 'bg-[#8e22bb] text-white'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            Crear cuenta
          </button>
        </div>

        {/* Formulario Correo y Contraseña */}
        <form onSubmit={handleEmailSubmit} className="space-y-3.5 text-left">
          {authMode === 'register' && (
            <div className="grid gap-1.5">
              <Label htmlFor="auth-name" className="text-xs font-bold text-zinc-800">
                Nombre completo *
              </Label>
              <Input
                id="auth-name"
                type="text"
                autoComplete="name"
                maxLength={100}
                placeholder="Ej. Sofía Hernández"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="rounded-xl h-11"
              />
            </div>
          )}

          <div className="grid gap-1.5">
            <Label htmlFor="auth-email" className="text-xs font-bold text-zinc-800">
              Correo electrónico *
            </Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="tucorreo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded-xl h-11"
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="auth-password" className="text-xs font-bold text-zinc-800">
              Contraseña {authMode === 'register' ? '(mín. 6 caracteres) *' : '*'}
            </Label>
            <Input
              id="auth-password"
              type="password"
              autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
              placeholder="••••••••"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="rounded-xl h-11"
            />
          </div>

          {authMode === 'register' && (
            <div className="flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-xs text-zinc-700">
              <Checkbox
                id="register-privacy"
                checked={acceptedPrivacy}
                onCheckedChange={(checked) => setAcceptedPrivacy(Boolean(checked))}
                className="mt-0.5"
              />
              <Label
                htmlFor="register-privacy"
                className="cursor-pointer text-xs font-normal leading-relaxed text-zinc-700"
              >
                Acepto el{' '}
                <Link
                  to="/aviso-de-privacidad"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#8e22bb] hover:underline"
                >
                  Aviso de Privacidad
                </Link>{' '}
                y los{' '}
                <Link
                  to="/terminos-y-condiciones"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#8e22bb] hover:underline"
                >
                  Términos y Condiciones
                </Link>
                .
              </Label>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2 h-12"
          >
            <MailIcon className="size-4 shrink-0" />
            <span>
              {isSubmitting
                ? 'Conectando...'
                : authMode === 'register'
                  ? 'Crear cuenta con correo'
                  : 'Ingresar con correo'}
            </span>
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-zinc-200" />
          <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            o continúa con
          </span>
          <div className="flex-grow border-t border-zinc-200" />
        </div>

        <div className="space-y-3">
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
            <ShieldCheckIcon className="size-3.5 text-primary shrink-0" />
            <span>Acceso seguro respaldado por Firebase Authentication</span>
          </div>
          <p className="text-center text-[11px] text-zinc-500 leading-relaxed m-0">
            Al ingresar aceptas nuestro{' '}
            <Link to="/aviso-de-privacidad" className="font-semibold text-[#8e22bb] hover:underline">
              Aviso de Privacidad
            </Link>{' '}
            y{' '}
            <Link
              to="/terminos-y-condiciones"
              className="font-semibold text-[#8e22bb] hover:underline"
            >
              Términos y Condiciones
            </Link>
            .
          </p>
        </div>

        <div className="pt-3 border-t border-zinc-100 text-center">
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
