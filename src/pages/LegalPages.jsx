import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheckIcon,
  FileTextIcon,
  TruckIcon,
  RefreshCcwIcon,
  MailIcon,
  MapPinIcon,
  ClockIcon
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { usePageMeta } from '../hooks/usePageMeta';
import { BUSINESS_INFO } from '../data/businessInfo';

const LEGAL_NAV = [
  { path: '/aviso-de-privacidad', label: 'Aviso de Privacidad', icon: ShieldCheckIcon },
  { path: '/terminos-y-condiciones', label: 'Términos y Condiciones', icon: FileTextIcon },
  { path: '/politica-de-envios', label: 'Política de Envíos', icon: TruckIcon },
  { path: '/politica-de-devoluciones', label: 'Devoluciones y Reembolsos', icon: RefreshCcwIcon }
];

function LegalLayout({ badge, title, subtitle, metaDescription, path, children }) {
  const location = useLocation();

  usePageMeta({
    title,
    description: metaDescription,
    path
  });

  return (
    <main className="w-full bg-[#fbfbfd] text-zinc-800 pb-24">
      <section className="border-b border-zinc-200/80 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Badge className="rounded-full bg-[#faf7fc] text-[#8e22bb] border border-[#8e22bb]/25 hover:bg-[#faf7fc] font-bold">
            {badge}
          </Badge>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#1e082b] leading-tight m-0">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed m-0">{subtitle}</p>
          <p className="text-xs text-zinc-400 m-0">
            Última actualización: {BUSINESS_INFO.lastUpdated}
          </p>

          <nav
            aria-label="Documentos legales"
            className="flex flex-wrap items-center gap-2 pt-3"
          >
            {LEGAL_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold no-underline transition-colors ${
                    isActive
                      ? 'bg-[#8e22bb] text-white'
                      : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-[#8e22bb]/40 hover:text-[#8e22bb]'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-[28px] border border-zinc-200 bg-white p-6 sm:p-9 space-y-6 text-sm leading-relaxed text-zinc-700">
          {children}
        </div>

        {/* Ficha centralizada de contacto del titular */}
        <aside className="rounded-[24px] border border-purple-200/80 bg-[#faf7fc] p-5 sm:p-6 space-y-3 text-xs sm:text-sm text-zinc-700">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#1e082b] m-0">
            Datos de Identificación y Contacto Oficial
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="block text-[11px] font-bold uppercase text-zinc-400">
                Responsable / Titular Comercial
              </span>
              <strong className="text-zinc-900">{BUSINESS_INFO.legalName}</strong>
              <span className="block text-xs text-zinc-500 mt-0.5">RFC: {BUSINESS_INFO.rfc}</span>
            </div>
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-900">
                <MailIcon className="size-3.5 text-[#8e22bb] shrink-0" />
                <a
                  href={`mailto:${BUSINESS_INFO.supportEmail}`}
                  className="text-[#8e22bb] hover:underline"
                >
                  {BUSINESS_INFO.supportEmail}
                </a>
              </span>
              <span className="block text-xs text-zinc-600">
                WhatsApp oficial: {BUSINESS_INFO.whatsappPhone}
              </span>
            </div>
            <div className="sm:col-span-2 pt-2 border-t border-purple-200/60 space-y-1">
              <span className="inline-flex items-start gap-1.5 text-xs text-zinc-700">
                <MapPinIcon className="size-3.5 text-[#8e22bb] shrink-0 mt-0.5" />
                <span>{BUSINESS_INFO.pickupAddress}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600 block">
                <ClockIcon className="size-3.5 text-[#8e22bb] shrink-0" />
                <span>{BUSINESS_INFO.pickupHours}</span>
              </span>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalLayout
      badge="LFPDPPP · Protección de Datos Personales"
      title="Aviso de Privacidad Integral"
      subtitle="Información transparente sobre el tratamiento, resguardo y derechos ARCO respecto a tus datos personales en MR. RABBIT México."
      metaDescription="Aviso de Privacidad Integral de MR. RABBIT México conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)."
      path="/aviso-de-privacidad"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          1. Identidad y domicilio del responsable
        </h2>
        <p className="m-0">
          En cumplimiento con la{' '}
          <strong>
            Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)
          </strong>{' '}
          y su Reglamento, <strong>{BUSINESS_INFO.legalName}</strong> (comercialmente{' '}
          <strong>{BUSINESS_INFO.brandName}</strong>, con RFC <strong>{BUSINESS_INFO.rfc}</strong> y
          punto de operación en <strong>{BUSINESS_INFO.pickupAddress}</strong>) es responsable del
          uso, resguardo y protección de los datos personales recabados a través del portal{' '}
          <strong>{BUSINESS_INFO.siteUrl}</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          2. Datos personales que recabamos
        </h2>
        <p className="m-0">
          Para procesar tus pedidos, gestionar tu cuenta y brindar atención postventa, podemos
          solicitar las siguientes categorías de datos personales:
        </p>
        <ul className="list-disc pl-5 space-y-1 m-0">
          <li>
            <strong>Datos de identificación y contacto:</strong> nombre completo, correo electrónico
            y número telefónico celular a 10 dígitos.
          </li>
          <li>
            <strong>Datos de entrega:</strong> calle, número exterior/interior, colonia, código
            postal, ciudad/municipio y entidad federativa.
          </li>
          <li>
            <strong>Datos fiscales (opcionales, solo si solicitas factura CFDI 4.0):</strong> razón
            social, RFC, código postal fiscal, régimen fiscal y uso de CFDI.
          </li>
        </ul>
        <p className="m-0 rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-xs text-emerald-950">
          <strong>Seguridad financiera:</strong> {BUSINESS_INFO.brandName}{' '}
          <strong>jamás solicita ni almacena</strong> números completos de tarjetas de crédito o
          débito, fechas de vencimiento ni códigos de seguridad (CVV). Todos los pagos se procesan
          directamente en la pasarela certificada PCI-DSS de <strong>MercadoPago</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          3. Finalidades del tratamiento
        </h2>
        <p className="m-0">
          <strong>Finalidades primarias (necesarias para el servicio):</strong>
        </p>
        <ul className="list-disc pl-5 space-y-1 m-0">
          <li>Crear y autenticar tu cuenta de cliente para consultar el historial de pedidos.</li>
          <li>
            Procesar, validar inventario y acreditar tus compras de alimento botánico, henos,
            paquetes configurables y accesorios.
          </li>
          <li>
            Coordinar la entrega en sucursal en Chihuahua o generar guías de envío nacional a
            domicilio.
          </li>
          <li>Emitir comprobantes fiscales digitales por internet (CFDI 4.0) cuando lo solicites.</li>
          <li>Atender aclaraciones, garantías, devoluciones y soporte al cliente.</li>
        </ul>
        <p className="m-0 pt-1">
          <strong>Finalidades secundarias:</strong> enviarte avisos sobre nuevos lotes o promociones
          exclusivas solo cuando tú lo autorices expresamente; puedes oponerte en cualquier momento
          escribiendo a <strong>{BUSINESS_INFO.supportEmail}</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          4. Transferencias de datos a terceros encargados
        </h2>
        <p className="m-0">
          Con fundamento en el artículo 37 de la LFPDPPP, tus datos únicamente se comparten con los
          siguientes proveedores tecnológicos y logísticos estrictamente indispensables para cumplir
          el contrato de compraventa:
        </p>
        <ul className="list-disc pl-5 space-y-1 m-0">
          <li>
            <strong>MercadoPago (MercadoLibre, S. de R.L. de C.V.):</strong> procesamiento seguro de
            pagos, prevención de fraude y conciliación de cobros.
          </li>
          <li>
            <strong>Google Firebase (Google Cloud):</strong> infraestructura cifrada de
            autenticación de usuarios y base de datos de pedidos.
          </li>
          <li>
            <strong>Empresas de mensajería y paquetería nacional:</strong> entrega física de tu
            paquete en el domicilio indicado y seguimiento de rastreo.
          </li>
        </ul>
        <p className="m-0">
          No vendemos, alquilamos ni cedemos tus datos personales a terceros con fines publicitarios.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          5. Ejercicio de Derechos ARCO y revocación del consentimiento
        </h2>
        <p className="m-0">
          Tienes derecho en todo momento a <strong>Acceder</strong> a tus datos personales,{' '}
          <strong>Rectificarlos</strong> si son inexactos, <strong>Cancelarlos</strong> u{' '}
          <strong>Oponerte</strong> a su tratamiento (Derechos ARCO), así como a revocar tu
          consentimiento. Para ejercerlos, envía una solicitud al correo{' '}
          <a
            href={`mailto:${BUSINESS_INFO.supportEmail}`}
            className="font-bold text-[#8e22bb] hover:underline"
          >
            {BUSINESS_INFO.supportEmail}
          </a>{' '}
          indicando: (a) nombre completo y correo registrado, (b) descripción clara del derecho que
          deseas ejercer y (c) copia de identificación oficial vigente. Recibirás respuesta en un
          plazo máximo de <strong>20 días hábiles</strong> conforme al artículo 32 de la LFPDPPP.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          6. Uso de cookies y almacenamiento local
        </h2>
        <p className="m-0">
          Nuestro sitio utiliza almacenamiento local del navegador (<code>localStorage</code> y{' '}
          <code>sessionStorage</code>) y cookies técnicas estrictamente necesarias para conservar
          los artículos de tu carrito de compras, recordar temporalmente tus datos de entrega antes
          del pago y mantener activa tu sesión segura en Firebase Authentication.
        </p>
      </section>
    </LegalLayout>
  );
}

export function TermsAndConditions() {
  return (
    <LegalLayout
      badge="PROFECO · LFPC Art. 76 Bis y CFDI 4.0"
      title="Términos y Condiciones de Compra"
      subtitle="Condiciones comerciales aplicables a las compras minoristas (B2C) y cotizaciones mayoristas (B2B) realizadas en MR. RABBIT México."
      metaDescription="Términos y Condiciones de compra en línea, precios en MXN con IVA incluido y facturación CFDI 4.0 en MR. RABBIT México."
      path="/terminos-y-condiciones"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          1. Aceptación e información del proveedor
        </h2>
        <p className="m-0">
          Al navegar, crear una cuenta o realizar un pedido en{' '}
          <strong>{BUSINESS_INFO.siteUrl}</strong>, aceptas los presentes Términos y Condiciones
          celebrados con <strong>{BUSINESS_INFO.legalName}</strong> (RFC:{' '}
          <strong>{BUSINESS_INFO.rfc}</strong>), en observancia de la{' '}
          <strong>Ley Federal de Protección al Consumidor (LFPC)</strong> y la norma mexicana de
          comercio electrónico aplicable.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          2. Precios en Pesos Mexicanos ($ MXN) e impuestos incluidos
        </h2>
        <p className="m-0">
          Todos los precios exhibidos en nuestro catálogo, paquetes configurables y resumen de
          compra se expresan en <strong>Moneda Nacional (Pesos Mexicanos — $ MXN)</strong> e{' '}
          <strong>incluyen el Impuesto al Valor Agregado (IVA)</strong> o tasa aplicable conforme a
          las disposiciones fiscales vigentes en México. El costo de envío (o su exención por retiro
          en sucursal o paquete con envío gratis) se calcula y muestra de manera desglosada antes de
          proceder al pago.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          3. Disponibilidad, confirmación de pago y vigencia de órdenes
        </h2>
        <ul className="list-disc pl-5 space-y-1 m-0">
          <li>
            Los precios y existencias se verifican directamente en nuestro servidor al generar la
            preferencia de pago en <strong>MercadoPago</strong>.
          </li>
          <li>
            Cada preferencia de cobro tiene una <strong>vigencia máxima de 24 horas</strong> a
            partir de su emisión (incluyendo pagos referenciados o en efectivo en OXXO/bancos) a fin
            de garantizar la rotación fresca de inventario.
          </li>
          <li>
            El pedido se considera confirmado únicamente cuando MercadoPago notifica y liquida el
            estado <strong>aprobado</strong> en nuestro sistema, momento en el cual se descuenta de
            forma atómica el stock correspondiente.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          4. Facturación electrónica CFDI 4.0
        </h2>
        <p className="m-0">{BUSINESS_INFO.cfdiDeadlineText}</p>
        <p className="m-0 text-xs text-zinc-500">
          Por disposición contable, las compras no reclamadas para facturación individual dentro del
          mes calendario en curso se integran a la factura global de ventas al público en general.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          5. Uso adecuado de productos nutricionales y bienestar animal
        </h2>
        <p className="m-0">
          Nuestras fórmulas de Conejina, henos selectos, snacks botánicos y sustratos están
          diseñados exclusivamente para la nutrición e higiene de pequeños mamíferos herbívoros
          (conejos, cuyos y roedores afines). La información nutricional e infografías del sitio son
          orientativas y <strong>no sustituyen el diagnóstico ni tratamiento de un médico
          veterinario especialista en fauna exótica</strong>. En {BUSINESS_INFO.brandName}{' '}
          <strong>no vendemos ni comercializamos animales vivos</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          6. Legislación aplicable y jurisdicción
        </h2>
        <p className="m-0">
          Estos Términos y Condiciones se rigen por las leyes federales de los Estados Unidos
          Mexicanos. Para cualquier controversia derivada de una compra, el consumidor cuenta con el
          respaldo de la <strong>Procuraduría Federal del Consumidor (PROFECO)</strong> y la
          competencia de los tribunales aplicables en el Estado de Chihuahua, México.
        </p>
      </section>
    </LegalLayout>
  );
}

export function ShippingPolicy() {
  return (
    <LegalLayout
      badge="Logística Nacional y Retiro en Chihuahua"
      title="Política de Envíos y Entregas"
      subtitle="Conoce nuestras modalidades de recolección sin costo en Chihuahua y envíos por paquetería a toda la República Mexicana."
      metaDescription="Política de envíos nacionales, tiempos de preparación y retiro en sucursal Chihuahua de MR. RABBIT México."
      path="/politica-de-envios"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          1. Modalidades de entrega disponibles
        </h2>
        <p className="m-0">{BUSINESS_INFO.shippingPolicySummary}</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          2. Retiro en sucursal (Chihuahua, Chih. — $0.00 MXN)
        </h2>
        <ul className="list-disc pl-5 space-y-1 m-0">
          <li>
            <strong>Ubicación:</strong> {BUSINESS_INFO.pickupAddress}
          </li>
          <li>
            <strong>Horario de atención:</strong> {BUSINESS_INFO.pickupHours}
          </li>
          <li>
            <strong>Requisitos para recoger:</strong> una vez que tu pedido figure como{' '}
            <em>Pagado</em> o <em>En preparación</em>, presenta el ID de tu orden y el nombre de la
            persona autorizada registrada en el carrito.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          3. Envío nacional a domicilio y tiempos estimados
        </h2>
        <ul className="list-disc pl-5 space-y-1 m-0">
          <li>
            <strong>Tiempo de preparación:</strong> de <strong>1 a 2 días hábiles</strong> contados
            a partir de la acreditación efectiva del pago en MercadoPago, empacando cada bolsa y
            caja de heno con protección contra humedad.
          </li>
          <li>
            <strong>Tiempo de tránsito estimado:</strong> de <strong>2 a 5 días hábiles</strong> en
            ciudades principales y de <strong>5 a 8 días hábiles</strong> en códigos postales
            extendidos o sujetos a reexpedición por la paquetería.
          </li>
          <li>
            <strong>Beneficio de Envío Gratis:</strong> aplica automáticamente cuando todos los
            artículos del carrito cuentan con distintivo <em>Envío Gratis</em> (como nuestros
            Paquetes Configurables elegibles) o cuando el subtotal de productos iguala o supera el
            monto mínimo indicado en la página de carrito.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          4. Datos de domicilio e incidencias en tránsito
        </h2>
        <p className="m-0">
          Es responsabilidad del comprador verificar que la calle, número, colonia, código postal de
          5 dígitos y teléfono de contacto sean exactos antes de pagar. Si el paquete regresa a
          origen por domicilio incorrecto o ausencia tras los intentos de visita de la mensajería,
          el reenvío generará el costo de una nueva guía. Si recibes una caja visiblemente violada o
          dañada por la paquetería, toma fotografías antes de abrirla y repórtalo en un máximo de{' '}
          <strong>48 horas naturales</strong> a nuestro WhatsApp oficial{' '}
          <strong>{BUSINESS_INFO.whatsappPhone}</strong> o a{' '}
          <strong>{BUSINESS_INFO.supportEmail}</strong>.
        </p>
      </section>
    </LegalLayout>
  );
}

export function ReturnsPolicy() {
  return (
    <LegalLayout
      badge="Garantía de Frescura, Inocuidad y Reembolsos"
      title="Política de Devoluciones y Reembolsos"
      subtitle="Lineamientos claros de garantía, reposición por daño de origen y criterios sanitarios aplicables a alimentos y accesorios para mascotas."
      metaDescription="Política de devoluciones, reposiciones y reembolsos en alimentos botánicos perecederos y accesorios en MR. RABBIT México."
      path="/politica-de-devoluciones"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          1. Criterio sanitario en alimentos, henos y premios botánicos
        </h2>
        <p className="m-0">
          Por estrictas normas de <strong>higiene, bioseguridad animal e inocuidad en productos
          alimenticios y perecederos</strong>,{' '}
          <strong>
            no se aceptan cambios ni devoluciones en bolsas de Conejina, cajas de heno, flores,
            snacks o sustratos cuyos empaques hayan sido abiertos, desprecintados o manipulados
          </strong>{' '}
          después de su entrega, salvo que exista un <strong>defecto comprobable de fábrica</strong>{' '}
          o alteración de origen imputable a {BUSINESS_INFO.brandName}.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          2. Casos en los que sí aplica reposición sin costo o reembolso total
        </h2>
        <p className="m-0">
          Respaldamos al 100% tu compra conforme a la Ley Federal de Protección al Consumidor cuando
          se presente cualquiera de estos supuestos:
        </p>
        <ul className="list-disc pl-5 space-y-1 m-0">
          <li>Recibiste un producto o variante distinta a la especificada en tu orden pagada.</li>
          <li>El empaque primario llegó roto de origen o con defecto de fabricación comprobable.</li>
          <li>Faltó algún artículo incluido dentro de tu pedido o paquete configurable.</li>
        </ul>
        <p className="m-0">
          Para hacer válida la garantía, contáctanos dentro de los{' '}
          <strong>5 días naturales siguientes a la recepción</strong> vía{' '}
          <strong>{BUSINESS_INFO.supportEmail}</strong> o WhatsApp{' '}
          <strong>{BUSINESS_INFO.whatsappPhone}</strong> compartiendo tu ID de orden y fotografías
          claras del producto y su etiqueta/empaque.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          3. Devolución en accesorios no comestibles
        </h2>
        <p className="m-0">
          En artículos durables no perecederos (como heneras colgantes, arneses, cepillos o
          cortauñas), podrás solicitar cambio o devolución dentro de los{' '}
          <strong>5 días hábiles</strong> posteriores a la entrega siempre que el accesorio se
          encuentre <strong>completamente nuevo, sin uso, libre de pelo u olores y en su empaque
          original intacto</strong>. Cuando la devolución no obedezca a un defecto o error de
          surtido, el costo de la guía de retorno corre por cuenta del comprador.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-extrabold text-[#1e082b] m-0">
          4. Procedimiento y tiempos de reembolso
        </h2>
        <p className="m-0">
          Una vez revisada y aprobada tu solicitud (en un plazo máximo de 48 horas hábiles), podrás
          elegir entre el <strong>envío inmediato de reposición sin cargo</strong> o el{' '}
          <strong>reembolso íntegro</strong> a través de <strong>MercadoPago</strong> al mismo
          método de pago empleado en la compra original. El tiempo en verse reflejado en tu estado
          de cuenta depende del banco emisor (habitualmente entre 3 y 10 días hábiles bancarios).
        </p>
      </section>
    </LegalLayout>
  );
}
