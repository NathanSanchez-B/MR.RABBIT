import conejinaClasicaImg from '../assets/conejina-clasica.jpg';
import conejinaEspecialImg from '../assets/conejina-especial.jpg';
import conejinaPremiumImg from '../assets/conejina-premium.jpg';
import henoAvenaImg from '../assets/heno-avena.jpg';
import tuboParaRoerImg from '../assets/tubo-para-roer.jpg';
import mixBotanicoImg from '../assets/mix-botanico.jpg';
import mixFloresPremiumImg from '../assets/mix-flores-premium.jpg';
import snackTartaPremiumImg from '../assets/snack-tarta-premium.jpg';
import pelletsAlfalfaImg from '../assets/pellets-alfalfa.jpg';
import arnesConejoImg from '../assets/arnes-conejo.jpg';
import sustratoNakaiImg from '../assets/sustrato-nakai.jpg';
import heneraColganteImg from '../assets/henera-colgante.jpg';

// Catálogo base de respaldo (usado en desarrollo local y para sincronización inicial desde Admin)
export const MOCK_PRODUCTS = [
  {
    productId: 'prod_1',
    name: 'Conejina Clásica Etiqueta Verde 1 kg',
    description:
      'Fórmula con mayor aporte de proteína y nutrientes esenciales, ideal para gazapos en crecimiento, hembras gestantes y etapa de lactancia.',
    price: 185.0,
    stock: 22,
    petType: 'conejos',
    category: 'alimentacion',
    imageUrl: conejinaClasicaImg,
    isNew: false,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_2',
    name: 'Conejina Especial Pellet Delgado 1 kg',
    description:
      'Pellet delgado con proteína moderada formulado para mantenimiento diario, desgaste dental uniforme y peso estable en conejos adultos.',
    price: 210.0,
    stock: 20,
    petType: 'conejos',
    category: 'alimentacion',
    imageUrl: conejinaEspecialImg,
    isNew: true,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_3',
    name: 'Conejina Premium con Botánicos 1 kg',
    description:
      'Fórmula funcional enriquecida con caléndula, rosa de castilla, manzanilla y antioxidantes naturales para bienestar digestivo e inmunológico.',
    price: 250.0,
    stock: 15,
    petType: 'conejos',
    category: 'alimentacion',
    imageUrl: conejinaPremiumImg,
    isNew: true,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_4',
    name: 'Heno de Avena Selecto MR. RABBIT 1 kg',
    description:
      'Caja de heno de avena 100% natural de corte fresco, alto en fibra larga indispensable para el desgaste dental y la salud digestiva de conejos y cuyos.',
    price: 165.0,
    stock: 25,
    petType: 'conejos',
    category: 'heno',
    imageUrl: henoAvenaImg,
    isNew: true,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_5',
    name: 'Tubo para Roer con Mix de Hierbas y Rosas',
    description:
      'Juguete y snack comestible recubierto con mezcla floral natural para el desgaste dental y enriquecimiento ambiental de conejos y cuyos.',
    price: 115.0,
    stock: 14,
    petType: 'conejos',
    category: 'snacks',
    imageUrl: tuboParaRoerImg,
    isNew: false,
    isPromo: true,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_6',
    name: 'Mix Botánico Ortiga, Menta y Diente de León 70 g',
    description:
      'Mezcla de finas hierbas seleccionadas para complementar la alimentación diaria y el bienestar integral de cuyos y conejos.',
    price: 135.0,
    stock: 18,
    petType: 'cuyos',
    category: 'alimentacion',
    imageUrl: mixBotanicoImg,
    isNew: true,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_7',
    name: 'Paquete Especial MR. RABBIT (Envío Gratis)',
    description:
      'Incluye Conejina Especial de pellet delgado + complemento de 1 kg a elegir + snack botánico a elegir con envío gratis incluido.',
    price: 500.0,
    stock: 12,
    petType: 'conejos',
    category: 'paquetes',
    imageUrl: conejinaEspecialImg,
    isNew: false,
    isPromo: true,
    freeShipping: true,
    isBundle: true,
    bundleOptions: [
      {
        label: 'Complemento 1 kg',
        choices: ['Heno de avena 1 kg', 'Conejina Clásica 1 kg', 'Pellets de alfalfa']
      },
      {
        label: 'Snack Natural',
        choices: [
          'Tubo para roer con hierbas',
          'Mix de Flores Premium 70 g',
          'Manzana deshidratada 60 g'
        ]
      }
    ],
    isActive: true
  },
  {
    productId: 'prod_8',
    name: 'Arnés Ergonómico de Paseo con Correa',
    description:
      'Arnés suave de tela transpirable con estampado botánico, ajuste cómodo y correa incluida para paseos seguros.',
    price: 220.0,
    stock: 8,
    petType: 'conejos',
    category: 'accesorios',
    imageUrl: arnesConejoImg,
    isNew: false,
    isPromo: true,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_9',
    name: 'Mix de Flores Premium MR. RABBIT 70 g',
    description:
      'Sinergia de caléndula, manzanilla y pétalos de rosa seleccionados para el bienestar digestivo de conejos, cuyos y hámsteres.',
    price: 140.0,
    stock: 16,
    petType: 'conejos',
    category: 'snacks',
    imageUrl: mixFloresPremiumImg,
    isNew: false,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_10',
    name: 'Snack Tarta Premium de Finas Hierbas y Rosas',
    description:
      'Tarta artesanal prensada con hierbas aromáticas y pétalos de rosa de castilla para conejos y cuyos.',
    price: 95.0,
    stock: 20,
    petType: 'conejos',
    category: 'snacks',
    imageUrl: snackTartaPremiumImg,
    isNew: false,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_11',
    name: 'Pellets de Alfalfa MR. RABBIT 120 g',
    description:
      'Snack nutritivo de alfalfa 100% natural en frasco resellable para conejos y cuyos.',
    price: 110.0,
    stock: 19,
    petType: 'cuyos',
    category: 'alimentacion',
    imageUrl: pelletsAlfalfaImg,
    isNew: false,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_12',
    name: 'Sustrato Absorbente Biodegradable NAKAI 3 kg',
    description:
      'Pellets biodegradables súper absorbentes libres de químicos que eliminan olores de forma natural.',
    price: 195.0,
    stock: 15,
    petType: 'conejos',
    category: 'accesorios',
    imageUrl: sustratoNakaiImg,
    isNew: false,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_13',
    name: 'Henera Colgante Dispensadora de 3 Ventanas',
    description:
      'Bolsa dispensadora de heno con ganchos metálicos que mantiene el alimento limpio y reduce el desperdicio.',
    price: 175.0,
    stock: 10,
    petType: 'conejos',
    category: 'accesorios',
    imageUrl: heneraColganteImg,
    isNew: false,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  }
];

export const formatCategoryLabel = (cat) => {
  const key = String(cat || '').trim().toLowerCase();
  const mapping = {
    alimentacion: 'Alimentación',
    'alimentación': 'Alimentación',
    'alimento completo': 'Alimentación',
    'alimento-conejos': 'Alimento para conejos',
    'alimento-roedores': 'Alimento para roedores',
    heno: 'Henos Selectos',
    henos: 'Henos Selectos',
    snacks: 'Snacks y frutas',
    snacks_accesorios: 'Snacks y frutas',
    higiene: 'Higiene y Salud',
    accesorios: 'Accesorios',
    paquetes: 'Paquetes',
    packs_especiales: 'Paquetes'
  };
  return mapping[key] || cat || 'General';
};
