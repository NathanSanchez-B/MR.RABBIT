import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LeafIcon,
  DropletsIcon,
  HomeIcon,
  SparklesIcon,
  AlertTriangleIcon,
  CheckCircle2Icon,
  ArrowRightIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePageMeta } from '../hooks/usePageMeta';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import imgNutricion from '../assets/alimentacion.jpeg';
import imgCorteUnas from '../assets/Uñas.jpeg';
import imgEdad from '../assets/edad.jpeg';
import imgCuidadosGral from '../assets/cuidados.jpg';

const RABBIT_GUIDE = {
  name: 'Cuidado de Conejos',
  badge: 'Guía Especializada · Conejos',
  intro:
    'Los conejos son herbívoros estrictos con un sistema digestivo en movimiento continuo. Su longevidad y salud dental dependen directamente de una dieta rica en fibra larga y un entorno libre de estrés.',
  catalogLink: '/catalogo?categoria=alimento-conejos',
  catalogCta: 'Ver alimento y paquetes para Conejos',
  feeding: [
    {
      title: '1. Heno fresco (80% de su dieta diaria)',
      detail:
        'El heno de avena o Timothy debe estar disponible las 24 horas. Es indispensable para el desgaste continuo de sus molares y para prevenir la estasis gastrointestinal. En gazapos (<6 meses) o hembras gestantes se recomienda heno de alfalfa.'
    },
    {
      title: '2. Alimento balanceado (Conejina MR. RABBIT)',
      detail:
        'Ofrece la fórmula adecuada según su etapa: Conejina Clásica (verde) para gazapos, gestación o lactancia; Conejina Especial (morada, pellet delgado) para mantenimiento de adultos; o Conejina Premium (roja) con caléndula, rosa de castilla y manzanilla.'
    },
    {
      title: '3. Vegetales verdes y snacks botánicos (10% - 15%)',
      detail:
        'Hojas verdes lavadas y secas (lechuga romana, cilantro, hojas de zanahoria) introducidas gradualmente. Los premios botánicos o fruta deshidratada se ofrecen de 2 a 3 veces por semana.'
    },
    {
      title: '4. Agua fresca y limpia todo el día',
      detail:
        'Preferentemente en tazón pesado de cerámica (les permite beber de forma más natural y abundante que en bebedero de balín), cambiando el agua diariamente.'
    }
  ],
  habitat: [
    'Espacio amplio o corral interior donde pueda dar al menos 3 saltos seguidos y estirarse por completo.',
    'Lecho lejos del sol directo, corrientes de aire frío o humedad; los conejos son muy vulnerables al golpe de calor (>26 °C).',
    'Piso antiderrapante (alfombras de algodón o tapetes seguros) para prevenir pododermatitis en sus patas.',
    'Escondite o túnel de madera natural para que descanse sintiéndose protegido.'
  ],
  hygiene: [
    'Nunca bañes a tu conejo con agua: les provoca hipotermia, hongos y estrés cardíaco severo. Ellos se acicalan solos como los gatos.',
    'Cepilla su pelaje de 2 a 3 veces por semana (y a diario en época de muda) para evitar bolas de pelo en el tracto digestivo.',
    'Esquinero sanitario con sustrato absorbente seguro (pellets de papel o madera sin fenoles), limpiándolo a diario.',
    'Revisión y recorte de uñas cada 4 a 6 semanas cuidando no tocar la vena interna.'
  ],
  forbidden:
    'Prohibido dar pan, galletas, semillas comerciales de colores, lácteos, aguacate, cebolla, ajo, papa cruda o chocolate.'
};

const INFOGRAFIAS = [
  {
    id: 'nutricion',
    title: 'Guía Visual de Alimentación',
    desc: 'Porciones recomendadas de heno diario, hojas verdes permitidas y alimento balanceado.',
    src: imgNutricion
  },
  {
    id: 'unas',
    title: 'Cómo cortar las uñas con seguridad',
    desc: 'Referencia visual del ángulo correcto para no lastimar la vena interna.',
    src: imgCorteUnas
  },
  {
    id: 'edad',
    title: 'Etapas y Crecimiento',
    desc: 'Requerimientos nutricionales desde gazapo hasta etapa adulta.',
    src: imgEdad
  },
  {
    id: 'cuidados-gral',
    title: 'Hábitat y Bienestar en Casa',
    desc: 'Consejos prácticos sobre enriquecimiento ambiental, cepillado y convivencia.',
    src: imgCuidadosGral
  }
];

function CareGuide() {
  const [selectedImage, setSelectedImage] = useState(null);

  usePageMeta({
    title: 'Guía de Cuidado de Conejos',
    description:
      'Guía práctica de alimentación botánica base (80% heno fresco + Conejina MR. RABBIT), hábitat interior seguro e higiene preventiva para conejos en México.',
    path: '/cuidados'
  });

  return (
    <main className="w-full bg-[#fbfbfd] text-zinc-800 pb-24">
      {/* Encabezado dedicado exclusivamente al Cuidado de Conejos */}
      <section className="border-b border-zinc-200/80 bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Badge className="bg-purple-100 text-primary hover:bg-purple-100 font-bold mb-3">
            {RABBIT_GUIDE.badge}
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-950 mb-4">
            Guía de Cuidado de Conejos
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 max-w-3xl m-0">
            Consulta nuestra guía práctica de alimentación botánica base, hábitat interior seguro e
            higiene preventiva para la salud digestiva y dental de tu conejo.
          </p>
        </div>
      </section>

      {/* Contenido de Cuidado de Conejos */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        {/* Resumen y enlace al catálogo */}
        <div className="rounded-[28px] border border-purple-200 bg-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-extrabold text-zinc-950 mb-2">{RABBIT_GUIDE.name}</h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed m-0">
              {RABBIT_GUIDE.intro}
            </p>
          </div>
          <Button
            asChild
            className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold shrink-0 gap-2 px-6"
          >
            <Link to={RABBIT_GUIDE.catalogLink} className="no-underline">
              {RABBIT_GUIDE.catalogCta}
              <ArrowRightIcon className="size-4" />
            </Link>
          </Button>
        </div>

        {/* 1. Alimentación Base */}
        <div className="rounded-[28px] border border-zinc-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <LeafIcon className="size-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block">
                Pilar 1 · Nutrición Diaria
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-950 m-0">
                Alimentación Base, Vegetales y Agua Fresca
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {RABBIT_GUIDE.feeding.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-zinc-200/90 bg-zinc-50/60 p-5 space-y-2"
              >
                <h4 className="text-base font-extrabold text-zinc-950 m-0">{item.title}</h4>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed m-0">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Alerta de alimentos prohibidos */}
          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 flex items-start gap-3">
            <AlertTriangleIcon className="size-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-rose-950">
              <strong className="font-bold">Alimentos estrictamente prohibidos: </strong>
              {RABBIT_GUIDE.forbidden}
            </div>
          </div>
        </div>

        {/* 2. Hábitat y 3. Higiene */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Hábitat */}
          <article className="rounded-[28px] border border-zinc-200 bg-white p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-purple-50 text-primary">
                <HomeIcon className="size-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary block">
                  Pilar 2 · Entorno Seguro
                </span>
                <h3 className="text-xl font-extrabold text-zinc-950 m-0">
                  Hábitat y Temperatura
                </h3>
              </div>
            </div>

            <ul className="space-y-3 text-sm text-zinc-600 list-none p-0 m-0">
              {RABBIT_GUIDE.habitat.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2Icon className="size-4 text-primary shrink-0 mt-1" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* Higiene */}
          <article className="rounded-[28px] border border-zinc-200 bg-white p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <DropletsIcon className="size-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-sky-700 block">
                  Pilar 3 · Salud Preventiva
                </span>
                <h3 className="text-xl font-extrabold text-zinc-950 m-0">
                  Higiene, Cepillado y Uñas
                </h3>
              </div>
            </div>

            <ul className="space-y-3 text-sm text-zinc-600 list-none p-0 m-0">
              {RABBIT_GUIDE.hygiene.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <SparklesIcon className="size-4 text-sky-600 shrink-0 mt-1" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        {/* Infografías de consulta visual */}
        <div className="pt-4 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary block mb-1">
              Material visual de apoyo
            </span>
            <h2 className="text-2xl font-extrabold text-zinc-950 m-0">
              Infografías Rápidas de Consulta
            </h2>
            <p className="text-sm text-zinc-600 mt-1 m-0">
              Haz clic en cualquier lámina para ampliarla en pantalla completa.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INFOGRAFIAS.map((info) => (
              <button
                key={info.id}
                type="button"
                onClick={() => setSelectedImage(info)}
                className="group text-left flex flex-col justify-between rounded-[24px] border border-zinc-200 bg-white p-3.5 transition-colors hover:border-[#8e22bb]/60"
              >
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-zinc-100 mb-3">
                  <img
                    src={info.src}
                    alt={info.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-zinc-950 group-hover:text-primary mb-1">
                    {info.title}
                  </h4>
                  <p className="text-xs text-zinc-500 m-0">{info.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Visor accesible con Dialog de shadcn/ui */}
      <Dialog
        open={Boolean(selectedImage)}
        onOpenChange={(open) => {
          if (!open) setSelectedImage(null);
        }}
      >
        <DialogContent className="sm:max-w-3xl max-h-[92vh] overflow-y-auto">
          {selectedImage && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedImage.title}</DialogTitle>
                <DialogDescription>{selectedImage.desc}</DialogDescription>
              </DialogHeader>
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 flex items-center justify-center">
                <img
                  src={selectedImage.src}
                  alt={selectedImage.title}
                  className="max-h-[72vh] w-auto object-contain"
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}

export default CareGuide;
