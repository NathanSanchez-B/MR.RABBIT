import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CompassIcon, HomeIcon, ShoppingBagIcon } from 'lucide-react';

function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center justify-center px-4 py-16">
      <div className="w-full rounded-[32px] border border-zinc-200/80 bg-white p-8 sm:p-12 text-center shadow-sm space-y-6">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#faf7fc] text-[#8e22bb] border border-[#8e22bb]/20">
          <CompassIcon className="size-8" />
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8e22bb] m-0">
            Error 404 · Ruta no encontrada
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1e082b] m-0">
            Esta madriguera no existe
          </h1>
          <p className="mx-auto max-w-md text-sm sm:text-base leading-relaxed text-zinc-600 m-0">
            El enlace que abriste cambió o ya no está disponible. Explora nuestro catálogo botánico o vuelve a la portada principal.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            asChild
            size="lg"
            className="w-full sm:w-auto rounded-full bg-[#8e22bb] hover:bg-[#761ca0] text-white font-semibold gap-2 px-7"
          >
            <Link to="/catalogo" className="no-underline">
              <ShoppingBagIcon className="size-4" />
              Explorar catálogo
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full sm:w-auto rounded-full border-zinc-200 font-semibold gap-2 px-7"
          >
            <Link to="/" className="no-underline">
              <HomeIcon className="size-4" />
              Volver al inicio
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

export default NotFound;
