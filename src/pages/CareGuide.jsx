import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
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

const SPECIES_GUIDES = {
  conejos: {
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
  },
  cuyos: {
    name: 'Cuidado de Cuyos (Cobayas)',
    badge: 'Guía Especializada · Cuyos',
    intro:
      'Los cuyos son roedores herbívoros sociables y vocales. A diferencia de otros mamíferos, su organismo no produce Vitamina C por sí mismo, por lo que su nutrición diaria debe cubrir este requerimiento esencial.',
    catalogLink: '/catalogo?categoria=alimento-roedores',
    catalogCta: 'Ver alimento y snacks para Cuyos',
    feeding: [
      {
        title: '1. Heno limpio e ilimitado (75% - 80% de su dieta)',
        detail:
          'Deben tener heno fresco de avena o pasto todo el día y toda la noche para mantener sus dientes cortos y su sistema digestivo activo.'
      },
      {
        title: '2. Alimento balanceado con Vitamina C estabilizada',
        detail:
          'Utiliza pellets formulados específicamente para cuyos enriquecidos con Vitamina C (nunca mezclas con semillas o maíz que causan asfixia y obesidad).'
      },
      {
        title: '3. Vegetales ricos en Vitamina C diarios',
        detail:
          'Pimiento morrón fresco (rojo, verde o amarillo sin semillas), hojas verdes oscuras y snacks botánicos naturales como caléndula y manzanilla.'
      },
      {
        title: '4. Agua fresca constante',
        detail:
          'Renueva su agua todos los días y lava el bebedero o tazón de cerámica para evitar acumulación de residuos.'
      }
    ],
    habitat: [
      'Recinto horizontal amplio de un solo nivel (los cuyos no son trepadores y las rampas empinadas pueden lesionar su columna o patas).',
      'Sustrato suave y libre de polvo (forro polar/fleece lavado sin suavizante o papel prensado) para proteger sus almohadillas plantares.',
      'Al menos un refugio o túnel amplio por cuyo donde pueda esconderse cuando escuche ruidos repentinos.',
      'Ambiente templado (18 °C a 24 °C), ventilado pero sin corrientes directas ni exposición solar.'
    ],
    hygiene: [
      'Retira restos de verdura fresca no consumida después de unas horas para que no fermente en su hábitat.',
      'Limpieza diaria de las zonas húmedas del sustrato y desinfección general del corral una vez por semana.',
      'No requieren baños de agua salvo indicación veterinaria específica; mantenlos limpios con cepillado suave.',
      'Recorte periódico de uñas con cortaúñas para pequeños mamíferos para evitar que se curven.'
    ],
    forbidden:
      'Nunca ofrezcas semillas de girasol, maíz duro, pan, lácteos, cebolla, aguacate, perejil en exceso ni alimentos con azúcar añadida.'
  }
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
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedImage, setSelectedImage] = useState(null);

  const rawSpecies = (searchParams.get('especie') || 'conejos').toLowerCase();
  const activeSpecies = rawSpecies === 'cuyos' || rawSpecies === 'cobayas' ? 'cuyos' : 'conejos';
  const guide = SPECIES_GUIDES[activeSpecies];

  const handleSelectSpecies = (speciesKey) => {
    setSearchParams({ especie: speciesKey });
  };

  return (
    <main className="w-full bg-[#fbfbfd] text-zinc-800 pb-20">
      {/* Encabezado y selector de especie (?especie=conejos|cuyos) */}
      <section className="border-b border-zinc-200/80 bg-white py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Badge className="bg-purple-100 text-primary hover:bg-purple-100 font-bold mb-3">
            {guide.badge}
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-950 mb-4">
            Guías de Cuidado MR. RABBIT
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 max-w-3xl mb-8">
            Selecciona la especie de tu mascota para consultar su guía completa de alimentación
            base, hábitat seguro e higiene preventiva.
          </p>

          {/* Pestañas sincronizadas con ?especie=conejos|cuyos */}
          <div className="inline-flex flex-wrap gap-2 rounded-2xl border border-zinc-200 bg-zinc-100/80 p-1.5">
            <Button
              type="button"
              variant={activeSpecies === 'conejos' ? 'default' : 'ghost'}
              onClick={() => handleSelectSpecies('conejos')}
              className="rounded-xl px-5 font-bold"
            >
              Cuidado de Conejos
            </Button>
            <Button
              type="button"
              variant={activeSpecies === 'cuyos' ? 'default' : 'ghost'}
              onClick={() => handleSelectSpecies('cuyos')}
              className="rounded-xl px-5 font-bold"
            >
              Cuidado de Cuyos
            </Button>
          </div>
        </div>
      </section>

      {/* Contenido de la Especie Activa */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        {/* Resumen de la especie */}
        <div className="rounded-3xl border border-purple-200 bg-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xs">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-extrabold text-zinc-950 mb-2">{guide.name}</h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed m-0">
              {guide.intro}
            </p>
          </div>
          <Button asChild className="rounded-xl font-bold shrink-0 gap-2">
            <Link to={guide.catalogLink} className="no-underline">
              {guide.catalogCta}
              <ArrowRightIcon className="size-4" />
            </Link>
          </Button>
        </div>

        {/* 1. Alimentación Base */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 space-y-6">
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
            {guide.feeding.map((item) => (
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
              {guide.forbidden}
            </div>
          </div>
        </div>

        {/* 2. Hábitat y 3. Higiene */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Hábitat */}
          <article className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 space-y-4">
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
              {guide.habitat.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2Icon className="size-4 text-primary shrink-0 mt-1" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* Higiene */}
          <article className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 space-y-4">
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
              {guide.hygiene.map((point) => (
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
              Material descargable y visual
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
                className="group text-left flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-md"
              >
                <div className="aspect-square w-full overflow-hidden rounded-xl bg-zinc-100 mb-3">
                  <img
                    src={info.src}
                    alt={info.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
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
