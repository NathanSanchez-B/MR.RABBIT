import { Link } from 'react-router-dom';
import {
  LeafIcon,
  MapPinIcon,
  TruckIcon,
  HeartHandshakeIcon,
  SparklesIcon,
  ArrowRightIcon,
  MessageCircleIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import cruellaImg from '../assets/cruella.jpg';
import henoAvenaImg from '../assets/heno-avena.jpg';

const WHATSAPP_URL =
  'https://wa.me/526142328935?text=Hola%20MR.%20RABBIT%2C%20quisiera%20conocer%20m%C3%A1s%20sobre%20sus%20alimentos%20y%20env%C3%ADos.';

function About() {
  return (
    <main className="w-full bg-[#fbfbfd] text-zinc-800 pb-24">
      {/* Encabezado Quiénes Somos */}
      <section className="border-b border-zinc-200/80 bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <Badge className="bg-purple-100 text-primary hover:bg-purple-100 font-bold">
                Quiénes Somos · MR. RABBIT México
              </Badge>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-950 leading-tight m-0">
                Nutrición especializada y botánicos naturales para conejos y cuyos.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed m-0">
                En <strong>MR. RABBIT</strong> nacimos con una misión clara: elevar el estándar de
                alimentación de los pequeños mamíferos en México mediante fórmulas honestas, henos
                frescos de corte selecto e ingredientes botánicos funcionales.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild size="lg" className="rounded-xl font-bold gap-2">
                  <Link to="/catalogo" className="no-underline">
                    Conocer nuestros productos
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-xl font-bold">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-underline gap-2"
                  >
                    <MessageCircleIcon className="size-4 text-emerald-600" />
                    Contactar por WhatsApp
                  </a>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100 shadow-lg aspect-[4/3]">
                <img
                  src={cruellaImg}
                  alt="MR. RABBIT Nutrición Especializada"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pilares de la marca */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-3">
            <div className="inline-flex size-11 items-center justify-center rounded-xl bg-purple-50 text-primary">
              <LeafIcon className="size-5" />
            </div>
            <h2 className="text-xl font-extrabold text-zinc-950 m-0">
              Formulaciones Botánicas Reales
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed m-0">
              Desarrollamos nuestras líneas <strong>Conejina Clásica, Especial y Premium</strong>{' '}
              cuidando el balance exacto de fibra y proteína, e integrando flores naturales como{' '}
              <strong>caléndula, rosa de castilla y manzanilla</strong> que aportan antioxidantes y
              bienestar digestivo sin conservadores artificiales.
            </p>
          </article>

          <article className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-3">
            <div className="inline-flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <MapPinIcon className="size-5" />
            </div>
            <h2 className="text-xl font-extrabold text-zinc-950 m-0">
              Desde Chihuahua para Todo México
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed m-0">
              Operamos con orgullo desde <strong>Chihuahua, Chih.</strong> con atención personalizada,
              entrega local en tienda y <strong>envíos nacionales a toda la República Mexicana</strong>{' '}
              (incluyendo envío gratis en nuestros paquetes configurables).
            </p>
          </article>

          <article className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-3">
            <div className="inline-flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <HeartHandshakeIcon className="size-5" />
            </div>
            <h2 className="text-xl font-extrabold text-zinc-950 m-0">
              Ética y Bienestar Animal
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed m-0">
              Nuestro compromiso es 100% con la salud y longevidad de tu mascota. En MR. RABBIT{' '}
              <strong>no comercializamos animales vivos</strong> y promovemos la tenencia responsable
              a través de nuestras guías gratuitas de cuidado para conejos y cuyos.
            </p>
          </article>
        </div>
      </section>

      {/* Bloque de Cobertura y Envíos */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10 shadow-xs">
          <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-zinc-200 bg-white p-3 aspect-[4/3]">
            <img
              src={henoAvenaImg}
              alt="Alimento y henos frescos MR. RABBIT"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary">
              <SparklesIcon className="size-3.5" />
              Calidad de Cosecha a su Plato
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight m-0">
              ¿Por qué miles de tutores confían en MR. RABBIT?
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed m-0">
              Cada lote de alimento, heno de avena, heno de alfalfa y snack botánico se selecciona y
              empaca cuidando su frescura, aroma y textura para garantizar el desgaste dental natural
              y una flora intestinal saludable.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
                <div className="flex items-center gap-2 font-bold text-sm text-zinc-900 mb-1">
                  <MapPinIcon className="size-4 text-primary" />
                  Cobertura Local en Chihuahua
                </div>
                <p className="text-xs text-zinc-600 m-0">
                  Retiro en tienda y asesoría directa sobre la dieta ideal para tu conejo o cuyo.
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <div className="flex items-center gap-2 font-bold text-sm text-emerald-950 mb-1">
                  <TruckIcon className="size-4 text-emerald-700" />
                  Envíos Nacionales
                </div>
                <p className="text-xs text-emerald-900/80 m-0">
                  Paquetes Clásico, Especial y Premium con envío gratis incluido a todo el país.
                </p>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap gap-3">
              <Button asChild className="rounded-xl font-bold">
                <Link to="/catalogo?categoria=paquetes" className="no-underline">
                  Ver Paquetes con Envío Gratis
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl font-bold">
                <Link to="/cuidados" className="no-underline">
                  Leer Guías de Cuidados
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;
