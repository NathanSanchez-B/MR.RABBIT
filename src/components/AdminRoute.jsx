import { Link, useLocation } from 'react-router-dom';
import { ShieldAlertIcon } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '@/components/ui/button';

/**
 * Protege rutas de administración: solo renderiza los hijos si user?.role === 'admin'.
 * Nota: es una barrera de UX; la seguridad real vive en firestore.rules.
 */
function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="min-h-[60vh] bg-zinc-50 flex items-center justify-center px-4 py-16">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="size-8 rounded-full border-2 border-[#8e22bb]/20 border-t-[#8e22bb] animate-spin" />
          <p className="text-sm font-medium text-zinc-600 m-0">Verificando permisos...</p>
        </div>
      </main>
    );
  }

  if (user?.role !== 'admin') {
    const redirect = encodeURIComponent(location.pathname.replace(/^\//, ''));
    return (
      <main className="min-h-[65vh] bg-zinc-50 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-[24px] border border-zinc-200 bg-white p-8 text-center space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlertIcon className="size-7" />
          </div>
          <h2 className="text-xl font-black text-[#1e082b] m-0">Acceso denegado</h2>
          <p className="text-sm text-zinc-600 m-0">
            Necesitas una cuenta de administrador para ver esta sección.
          </p>
          <div className="pt-2 flex justify-center">
            {!user ? (
              <Button
                asChild
                className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold px-6"
              >
                <Link to={`/login?redirect=${redirect}`} className="no-underline">
                  Iniciar sesión
                </Link>
              </Button>
            ) : (
              <Button asChild variant="outline" className="rounded-full font-bold px-6">
                <Link to="/catalogo" className="no-underline">
                  Volver al catálogo
                </Link>
              </Button>
            )}
          </div>
        </div>
      </main>
    );
  }

  return children;
}

export default AdminRoute;
