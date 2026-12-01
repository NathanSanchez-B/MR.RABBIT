import { resolveProductImage } from '../utils/resolveImage';
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2Icon,
  BoxesIcon,
  FileTextIcon,
  TruckIcon,
  PercentIcon,
  MinusIcon,
  PlusIcon,
  Trash2Icon,
  CheckCircle2Icon
} from 'lucide-react';
import { toast } from 'sonner';
import { usePageMeta } from '../hooks/usePageMeta';
import { BUSINESS_INFO } from '../data/businessInfo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const WHATSAPP_PHONE = BUSINESS_INFO.whatsappDigits;
const MIN_WHOLESALE_UNITS = 10;
const MIN_WHOLESALE_MXN = 2500;

const WHOLESALE_PRODUCTS = [
  {
    id: 'ws_conejina_clasica',
    name: 'Conejina Clásica Etiqueta Verde',
    presentation: 'Bolsa 1 kg',
    group: 'alimentos',
    groupLabel: 'Alimentos y Henos',
    retailPrice: 185,
    imageUrl: 'conejina-clasica.webp'
  },
  {
    id: 'ws_conejina_especial',
    name: 'Conejina Especial Pellet Delgado',
    presentation: 'Bolsa 1 kg',
    group: 'alimentos',
    groupLabel: 'Alimentos y Henos',
    retailPrice: 210,
    imageUrl: 'conejina-especial.webp'
  },
  {
    id: 'ws_conejina_premium',
    name: 'Conejina Premium con Botánicos',
    presentation: 'Bolsa 1 kg',
    group: 'alimentos',
    groupLabel: 'Alimentos y Henos',
    retailPrice: 250,
    imageUrl: 'conejina-premium.webp'
  },
  {
    id: 'ws_heno_avena',
    name: 'Heno de Avena Selecto MR. RABBIT',
    presentation: 'Caja 1 kg',
    group: 'alimentos',
    groupLabel: 'Alimentos y Henos',
    retailPrice: 165,
    imageUrl: 'heno-avena.webp'
  },
  {
    id: 'ws_mix_botanico',
    name: 'Mix Botánico Ortiga, Menta y Diente de León',
    presentation: 'Bolsa 70 g',
    group: 'snacks',
    groupLabel: 'Snacks Botánicos',
    retailPrice: 135,
    imageUrl: 'mix-botanico.webp'
  },
  {
    id: 'ws_mix_flores',
    name: 'Mix de Flores Premium MR. RABBIT',
    presentation: 'Bolsa 70 g',
    group: 'snacks',
    groupLabel: 'Snacks Botánicos',
    retailPrice: 140,
    imageUrl: 'mix-flores-premium.webp'
  },
  {
    id: 'ws_tubo_roer',
    name: 'Tubo para Roer con Mix de Hierbas y Rosas',
    presentation: 'Pieza individual',
    group: 'snacks',
    groupLabel: 'Snacks Botánicos',
    retailPrice: 115,
    imageUrl: 'tubo-para-roer.webp'
  },
  {
    id: 'ws_snack_tarta',
    name: 'Snack Tarta Premium de Finas Hierbas y Rosas',
    presentation: 'Pieza artesanal',
    group: 'snacks',
    groupLabel: 'Snacks Botánicos',
    retailPrice: 95,
    imageUrl: 'snack-tarta-premium.webp'
  },
  {
    id: 'ws_pellets_alfalfa',
    name: 'Pellets de Alfalfa MR. RABBIT',
    presentation: 'Frasco 120 g',
    group: 'snacks',
    groupLabel: 'Snacks Botánicos',
    retailPrice: 110,
    imageUrl: 'pellets-alfalfa.webp'
  },
  {
    id: 'ws_sustrato_nakai',
    name: 'Sustrato Absorbente Biodegradable NAKAI',
    presentation: 'Bolsa 3 kg',
    group: 'sustrato',
    groupLabel: 'Sustrato e Higiene',
    retailPrice: 195,
    imageUrl: 'sustrato-nakai.webp'
  }
];

const FILTER_TABS = [
  { id: 'todos', label: 'Todos' },
  { id: 'alimentos', label: 'Alimentos y Henos' },
  { id: 'snacks', label: 'Snacks Botánicos' },
  { id: 'sustrato', label: 'Sustrato NAKAI' }
];

function Wholesale() {
  const [selectedFilter, setSelectedFilter] = useState('todos');
  const [quantities, setQuantities] = useState({});

  // Datos del negocio B2B
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Veterinaria');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [needsInvoice, setNeedsInvoice] = useState(false);
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  usePageMeta({
    title: 'Proveedores y Venta al Mayoreo (B2B)',
    description:
      'Distribución mayorista de alimento botánico MR. RABBIT, Conejina, henos selectos y sustrato NAKAI para veterinarias y tiendas de mascotas en México.',
    path: '/mayoreo'
  });

  const visibleProducts = useMemo(() => {
    if (selectedFilter === 'todos') return WHOLESALE_PRODUCTS;
    return WHOLESALE_PRODUCTS.filter((p) => p.group === selectedFilter);
  }, [selectedFilter]);

  const selectedItems = useMemo(
    () =>
      WHOLESALE_PRODUCTS.filter((p) => (Number(quantities[p.id]) || 0) > 0).map((p) => ({
        ...p,
        qty: Number(quantities[p.id]) || 0
      })),
    [quantities]
  );

  const totalUnits = useMemo(
    () => selectedItems.reduce((acc, item) => acc + item.qty, 0),
    [selectedItems]
  );

  const referenceValue = useMemo(
    () => selectedItems.reduce((acc, item) => acc + item.qty * item.retailPrice, 0),
    [selectedItems]
  );

  const meetsMinimum = totalUnits >= MIN_WHOLESALE_UNITS || referenceValue >= MIN_WHOLESALE_MXN;

  const setProductQty = (id, rawVal) => {
    const parsed = Math.max(0, Math.min(999, parseInt(rawVal, 10) || 0));
    setQuantities((prev) => ({
      ...prev,
      [id]: parsed
    }));
  };

  const adjustProductQty = (id, delta) => {
    setQuantities((prev) => {
      const current = Number(prev[id]) || 0;
      const next = Math.max(0, Math.min(999, current + delta));
      return {
        ...prev,
        [id]: next
      };
    });
  };

  const handleRequestQuote = (e) => {
    e.preventDefault();

    if (selectedItems.length === 0 || totalUnits === 0) {
      toast.warning('Agrega al menos un producto al cotizador mayorista.');
      return;
    }

    if (!meetsMinimum) {
      toast.warning(
        `El pedido mínimo mayorista es de ${MIN_WHOLESALE_UNITS} unidades surtidas o $${MIN_WHOLESALE_MXN.toLocaleString('es-MX')} MXN.`
      );
      return;
    }

    if (!businessName.trim() || !city.trim() || !phone.trim()) {
      toast.warning('Completa el nombre del negocio, ciudad y teléfono para enviar tu cotización.');
      return;
    }

    if (!acceptedLegal) {
      toast.warning(
        'Acepta el Aviso de Privacidad y los Términos y Condiciones antes de enviar tu solicitud.'
      );
      return;
    }

    const lines = [
      'Hola MR. RABBIT, solicito cotización de venta al por mayor:',
      '',
      `*Negocio:* ${businessName.trim()} (${businessType})`,
      `*Ciudad:* ${city.trim()}`,
      `*Teléfono:* ${phone.trim()}`,
      `*Requiere factura CFDI:* ${needsInvoice ? 'Sí' : 'No'}`,
      '',
      '*Desglose del pedido solicitado:*',
      ...selectedItems.map(
        (item) => `- ${item.qty} uds × ${item.name} (${item.presentation})`
      ),
      '',
      `*Total de unidades:* ${totalUnits} piezas`
    ];

    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="w-full bg-[#fbfbfd] text-zinc-900 pb-24">
      {/* Encabezado B2B */}
      <section className="border-b border-zinc-200/80 bg-white py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <Badge className="rounded-full bg-[#faf7fc] text-[#8e22bb] border border-[#8e22bb]/25 hover:bg-[#faf7fc] font-bold">
              Proveedores y Distribución B2B
            </Badge>

            <h1 className="text-3xl sm:text-5xl font-black uppercase leading-[0.95] tracking-tight text-[#1e082b] m-0">
              Venta al Por Mayor MR. RABBIT
            </h1>

            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed m-0">
              Abastecemos a <strong>clínicas veterinarias, tiendas de mascotas, criaderos y distribuidores</strong>{' '}
              en Chihuahua, Chih. y toda la República Mexicana con alimento botánico fresco, henos
              selectos, snacks naturales y sustrato biodegradable.
            </p>

            <div className="pt-1">
              <Button
                asChild
                size="lg"
                className="min-h-[46px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold px-6 text-xs sm:text-sm"
              >
                <a href="#cotizador-mayoreo" className="no-underline">
                  Armar pedido en el cotizador &darr;
                </a>
              </Button>
            </div>
          </div>

          {/* Condiciones comerciales transparentes */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <article className="rounded-[24px] border border-zinc-200 bg-[#fbfbfd] p-5 space-y-2">
              <div className="inline-flex size-10 items-center justify-center rounded-xl bg-purple-50 text-[#8e22bb]">
                <BoxesIcon className="size-5" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-tight text-[#1e082b] m-0">
                Pedido Mínimo
              </h2>
              <p className="text-xs text-zinc-600 leading-relaxed m-0">
                Órdenes mayoristas a partir de <strong>10 unidades surtidas</strong> o{' '}
                <strong>$2,500 MXN</strong> por pedido.
              </p>
            </article>

            <article className="rounded-[24px] border border-zinc-200 bg-[#fbfbfd] p-5 space-y-2">
              <div className="inline-flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-[#10b981]">
                <PercentIcon className="size-5" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-tight text-[#1e082b] m-0">
                Margen Preferencial
              </h2>
              <p className="text-xs text-zinc-600 leading-relaxed m-0">
                Lista de precios de distribuidor escalonada por volumen y descuentos adicionales por
                caja cerrada.
              </p>
            </article>

            <article className="rounded-[24px] border border-zinc-200 bg-[#fbfbfd] p-5 space-y-2">
              <div className="inline-flex size-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                <FileTextIcon className="size-5" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-tight text-[#1e082b] m-0">
                Facturación Disponible
              </h2>
              <p className="text-xs text-zinc-600 leading-relaxed m-0">
                Emisión de factura fiscal CFDI 4.0 para clínicas veterinarias, comercios y
                distribuidores.
              </p>
            </article>

            <article className="rounded-[24px] border border-zinc-200 bg-[#fbfbfd] p-5 space-y-2">
              <div className="inline-flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <TruckIcon className="size-5" />
              </div>
              <h2 className="text-sm font-black uppercase tracking-tight text-[#1e082b] m-0">
                Envíos Consolidados
              </h2>
              <p className="text-xs text-zinc-600 leading-relaxed m-0">
                Entrega local directa en Chihuahua y envíos consolidados en cajas protegidas a todo
                México.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Catálogo y Cotizador Rápido al Por Mayor */}
      <section
        id="cotizador-mayoreo"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-6 border-b border-zinc-200">
          <div>
            <span className="text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] block mb-1">
              Cotizador Mayorista Directo
            </span>
            <h2 className="text-2xl sm:text-3xl font-black uppercase leading-[0.95] tracking-tight text-[#1e082b] m-0">
              Selecciona Volumen por Producto
            </h2>
          </div>

          {/* Filtros rápidos deslizables en móvil */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {FILTER_TABS.map((tab) => {
              const active = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedFilter(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#8e22bb] text-white'
                      : 'border border-zinc-200 bg-white text-zinc-700 hover:border-[#8e22bb]/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Lista de productos para volumen */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-3 min-w-0">
            {visibleProducts.map((product) => {
              const qty = Number(quantities[product.id]) || 0;
              return (
                <article
                  key={product.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-[22px] border p-3.5 sm:p-4 transition-colors ${
                    qty > 0
                      ? 'border-[#8e22bb] bg-purple-50/30'
                      : 'border-zinc-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="size-16 sm:size-18 shrink-0 overflow-hidden rounded-2xl border border-zinc-100 bg-white p-2">
                      <img
                        src={resolveProductImage(product)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <span className="block text-[10px] font-black uppercase tracking-wider text-[#8e22bb]">
                        {product.groupLabel}
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#1e082b] leading-snug m-0 break-words">
                        {product.name}
                      </h3>
                      <p className="text-xs text-zinc-500 m-0">
                        {product.presentation} · PVP público ref.{' '}
                        <strong className="text-zinc-700">${product.retailPrice.toFixed(2)} MXN</strong>
                      </p>
                    </div>
                  </div>

                  {/* Controles de cantidad por volumen / caja */}
                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-zinc-100 shrink-0">
                    <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-1.5 py-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Restar 1 a ${product.name}`}
                        onClick={() => adjustProductQty(product.id, -1)}
                        disabled={qty <= 0}
                        className="rounded-full size-7"
                      >
                        <MinusIcon className="size-3.5" />
                      </Button>

                      <input
                        type="number"
                        min="0"
                        max="999"
                        aria-label={`Cantidad de ${product.name}`}
                        value={qty === 0 ? '' : qty}
                        placeholder="0"
                        onChange={(e) => setProductQty(product.id, e.target.value)}
                        className="w-12 text-center text-sm font-black text-[#1e082b] bg-transparent focus:outline-none"
                      />

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Sumar 1 a ${product.name}`}
                        onClick={() => adjustProductQty(product.id, 1)}
                        className="rounded-full size-7"
                      >
                        <PlusIcon className="size-3.5" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => adjustProductQty(product.id, 5)}
                        className="h-8 rounded-full px-2.5 text-xs font-bold bg-white"
                      >
                        +5
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => adjustProductQty(product.id, 10)}
                        className="h-8 rounded-full px-2.5 text-xs font-bold border-purple-200 text-[#8e22bb] bg-white hover:bg-purple-50"
                      >
                        +10
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Panel de Resumen y Datos del Negocio */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-22 rounded-[24px] border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <Building2Icon className="size-5 text-[#8e22bb] shrink-0" />
                <h3 className="text-base font-black uppercase tracking-tight text-[#1e082b] m-0">
                  Resumen Mayorista
                </h3>
              </div>

              {totalUnits > 0 && (
                <button
                  type="button"
                  onClick={() => setQuantities({})}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-rose-600"
                >
                  <Trash2Icon className="size-3.5" />
                  Limpiar
                </button>
              )}
            </div>

            {/* Contador automático de unidades totales */}
            <div className="rounded-2xl border border-purple-200/80 bg-[#faf7fc] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-zinc-600">
                <span>Productos distintos (SKUs)</span>
                <strong className="text-[#1e082b] font-bold">{selectedItems.length}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#1e082b]">Unidades totales</span>
                <span className="text-xl font-black font-mono text-[#8e22bb]">
                  {totalUnits} {totalUnits === 1 ? 'pieza' : 'piezas'}
                </span>
              </div>

              <div className="pt-2 border-t border-purple-200/60 text-xs">
                {meetsMinimum ? (
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                    <CheckCircle2Icon className="size-4 shrink-0" />
                    Cumple con el volumen mínimo mayorista
                  </span>
                ) : (
                  <span className="text-zinc-600">
                    Pedido mínimo sugerido: <strong>{MIN_WHOLESALE_UNITS} unidades</strong> (faltan{' '}
                    {Math.max(0, MIN_WHOLESALE_UNITS - totalUnits)} uds.) o $2,500 MXN.
                  </span>
                )}
              </div>
            </div>

            {selectedItems.length > 0 && (
              <ul className="max-h-40 overflow-y-auto space-y-1.5 text-xs text-zinc-700 list-none p-0 m-0 border-b border-zinc-100 pb-3">
                {selectedItems.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-2">
                    <span className="truncate">{item.name}</span>
                    <strong className="font-mono text-[#1e082b] shrink-0">×{item.qty}</strong>
                  </li>
                ))}
              </ul>
            )}

            {/* Formulario de datos comerciales */}
            <form onSubmit={handleRequestQuote} className="space-y-3.5">
              <div className="grid gap-1.5">
                <Label htmlFor="ws-business" className="text-xs font-bold text-zinc-800">
                  Nombre del negocio o veterinaria *
                </Label>
                <Input
                  id="ws-business"
                  type="text"
                  placeholder="Ej. Clínica Veterinaria San Francisco"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                  className="rounded-xl"
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="ws-type" className="text-xs font-bold text-zinc-800">
                  Giro del negocio
                </Label>
                <Select value={businessType} onValueChange={setBusinessType}>
                  <SelectTrigger id="ws-type" className="w-full rounded-xl">
                    <SelectValue placeholder="Selecciona giro" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Veterinaria">Clínica Veterinaria</SelectItem>
                    <SelectItem value="Tienda de mascotas">Tienda de Mascotas / Pet Shop</SelectItem>
                    <SelectItem value="Distribuidor">Distribuidor Regional</SelectItem>
                    <SelectItem value="Criadero / Refugio">Criadero / Refugio</SelectItem>
                    <SelectItem value="Otro">Otro comercio</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="ws-city" className="text-xs font-bold text-zinc-800">
                    Ciudad y Estado *
                  </Label>
                  <Input
                    id="ws-city"
                    type="text"
                    placeholder="Ej. Chihuahua, Chih."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="rounded-xl"
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="ws-phone" className="text-xs font-bold text-zinc-800">
                    Teléfono / WhatsApp *
                  </Label>
                  <Input
                    id="ws-phone"
                    type="tel"
                    placeholder="Ej. 614 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <Checkbox
                  id="ws-invoice"
                  checked={needsInvoice}
                  onCheckedChange={(checked) => setNeedsInvoice(Boolean(checked))}
                />
                <Label htmlFor="ws-invoice" className="cursor-pointer text-xs font-medium text-zinc-700">
                  Requiero factura fiscal CFDI 4.0
                </Label>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-zinc-200/80 bg-[#faf7fc] p-3 text-xs text-zinc-700">
                <Checkbox
                  id="ws-accept-legal"
                  checked={acceptedLegal}
                  onCheckedChange={(checked) => setAcceptedLegal(Boolean(checked))}
                  className="mt-0.5"
                />
                <Label
                  htmlFor="ws-accept-legal"
                  className="cursor-pointer text-xs font-normal leading-relaxed text-zinc-700"
                >
                  He leído y acepto el{' '}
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

              <Button
                type="submit"
                size="lg"
                className="w-full h-auto min-h-[48px] py-3 rounded-full bg-[#10b981] hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm whitespace-normal text-center leading-snug gap-2 px-4"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="size-4 shrink-0"
                >
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.87 11.87 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                </svg>
                <span>Solicitar cotización mayorista por WhatsApp</span>
              </Button>
            </form>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default Wholesale;
