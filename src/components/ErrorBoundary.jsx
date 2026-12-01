import { Component } from 'react';
import { AlertTriangleIcon, RefreshCwIcon, HomeIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CHUNK_RELOAD_KEY = 'mr_rabbit_chunk_reload_path';

function isDynamicChunkError(error) {
  const msg = String(error?.message || error || '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk|Unable to preload CSS/i.test(
    msg
  );
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error, errorInfo) {
    if (isDynamicChunkError(error) && typeof window !== 'undefined') {
      try {
        const currentPath = window.location.pathname;
        if (window.sessionStorage.getItem(CHUNK_RELOAD_KEY) !== currentPath) {
          window.sessionStorage.setItem(CHUNK_RELOAD_KEY, currentPath);
          window.location.reload();
          return;
        }
      } catch {
        // Ignorar errores de sessionStorage en navegación privada estricta
      }
    }
    console.error('[ErrorBoundary] Error capturado en vista:', error, errorInfo);
  }

  handleReload = () => {
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
      } catch {
        // noop
      }
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="mx-auto flex min-h-[65vh] w-full max-w-2xl items-center justify-center px-4 py-16">
        <div className="w-full rounded-[28px] border border-zinc-200/80 bg-white p-8 sm:p-10 text-center shadow-sm space-y-5">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#faf7fc] text-[#8e22bb] border border-[#8e22bb]/20">
            <AlertTriangleIcon className="size-7" />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8e22bb] m-0">
              Actualización disponible
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1e082b] m-0">
              No pudimos cargar esta vista
            </h1>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-zinc-600 m-0">
              Es posible que hayamos publicado una versión nueva del sitio o que tu conexión se haya interrumpido momentáneamente. Recarga la página para continuar.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              type="button"
              onClick={this.handleReload}
              className="w-full sm:w-auto rounded-full bg-[#8e22bb] hover:bg-[#761ca0] text-white font-semibold gap-2 px-6"
            >
              <RefreshCwIcon className="size-4" />
              Recargar página
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full sm:w-auto rounded-full border-zinc-200 font-semibold gap-2 px-6"
            >
              <a href="/" className="no-underline">
                <HomeIcon className="size-4" />
                Ir al inicio
              </a>
            </Button>
          </div>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
