import { Link } from 'react-router-dom';
import {
  LeafIcon,
  MapPinIcon,
  HeartHandshakeIcon,
  ArrowRightIcon,
  MessageCircleIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePageMeta } from '../hooks/usePageMeta';
import { BUSINESS_INFO } from '../data/businessInfo';
import cruellaImg from '../assets/cruella.webp';

const WHATSAPP_URL = `https://wa.me/${BUSINESS_INFO.whatsappDigits}?text=Hola%20MR.%20RABBIT%2C%20quisiera%20conocer%20m%C3%A1s%20sobre%20sus%20alimentos%20y%20env%C3%ADos.`;

function About() {
  usePageMeta({
    title: 'Quiénes Somos',
    description:
      'Conoce MR. RABBIT México: nutrición botánica especializada, Conejina Clásica, Especial y Premium desde Chihuahua con envíos a toda la República Mexicana.',
    path: '/quienes-somos'
  });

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
                <Button asChild size="lg" className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2 px-6">
                  <Link to="/catalogo" className="no-underline">
                    Conocer nuestros productos
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-full font-bold px-6">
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
              <div className="mx-auto max-w-md lg:max-w-none overflow-hidden rounded-[28px] border border-zinc-200 bg-[#f3e8fa] aspect-square lg:aspect-[4/5] max-h-[460px]">
                <img
                  src={cruellaImg}
                  alt="Cruella — Mascota Oficial MR. RABBIT"
                  width={880}
                  height={1100}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_18%]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pilares de la marca */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="rounded-[24px] border border-zinc-200 bg-white p-6 space-y-3">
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

          <article className="rounded-[24px] border border-zinc-200 bg-white p-6 space-y-3">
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

          <article className="rounded-[24px] border border-zinc-200 bg-white p-6 space-y-3">
            <div className="inline-flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <HeartHandshakeIcon className="size-5" />
            </div>
            <h2 className="text-xl font-extrabold text-zinc-950 m-0">
              Ética y Bienestar Animal
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed m-0">
              Nuestro compromiso es 100% con la salud y longevidad de tu mascota. En MR. RABBIT{' '}
              <strong>no comercializamos animales vivos</strong> y promovemos la tenencia responsable
              a través de nuestra guía gratuita de cuidado para conejos.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}

export default About;
