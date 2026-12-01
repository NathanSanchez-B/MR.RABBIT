/**
 * Datos fiscales, operativos y de contacto centralizados de MR. RABBIT México.
 * Edita este único archivo para actualizar todas las vistas legales, el pie de página
 * y las instrucciones de retiro en sucursal antes de operar cobros comerciales.
 */
export const BUSINESS_INFO = {
  brandName: 'MR. RABBIT México',
  siteUrl: 'https://mrrabbitmexico.com.mx',
  // Confirmar razón social / nombre completo del titular dado de alta ante el SAT:
  legalName: 'MR. RABBIT México (Titular fiscal por confirmar antes de facturación)',
  // Confirmar clave RFC con homoclave vigente ante el SAT:
  rfc: 'RFC PENDIENTE DE CONFIRMAR',
  // Confirmar domicilio físico exacto de entrega local en Chihuahua:
  pickupAddress:
    'Punto de entrega MR. RABBIT en Chihuahua, Chih., México (calle y número exactos confirmados al programar tu recolección; edita pickupAddress en src/data/businessInfo.js)',
  pickupHours: 'Lunes a viernes de 10:00 a 18:30 h · Sábados de 10:00 a 14:00 h (Hora de Chihuahua)',
  supportEmail: 'contacto@mrrabbitmexico.com.mx',
  whatsappPhone: '+52 614 232 8935',
  whatsappDigits: '526142328935',
  shippingPolicySummary:
    'Retiro sin costo ($0 MXN) en Chihuahua, Chih., y envíos nacionales a toda la República Mexicana mediante paquetería rastreable (1 a 2 días hábiles de preparación más 2 a 5 días hábiles de tránsito estándar). Envío gratis al adquirir exclusivamente Paquetes Configurables con envío incluido o en pedidos elegibles.',
  cfdiDeadlineText:
    'Si requieres factura fiscal CFDI 4.0, solicítala dentro del mismo mes calendario en que realizaste tu compra enviando tu número de orden, Constancia de Situación Fiscal actualizada, uso de CFDI y correo electrónico a nuestros canales oficiales de atención.',
  lastUpdated: '1 de diciembre de 2026'
};
