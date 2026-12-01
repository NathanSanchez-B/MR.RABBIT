import logoImg from '../assets/Logo.png';

const assetModules = import.meta.glob('../assets/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

const assetsByFilename = {};
const assetsBySlug = {};
const canonicalNameByFilename = {};
const canonicalNameBySlug = {};

// Sufijo de hash que Vite agrega al compilar activos (ej. conejina-clasica-Dkuqh6gF.webp)
const VITE_HASH_SUFFIX_PATTERN = /-[A-Za-z0-9_-]{8}(?=\.[^.]+$)/;

const PLACEHOLDER_HOST_PATTERN =
  /^https?:\/\/([^/]+\.)?(placehold\.co|via\.placeholder\.com|dummyimage\.com)(\/|$)/i;

function normalizeSlug(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

for (const [path, url] of Object.entries(assetModules)) {
  const originalFilename = path.split('/').pop();
  const lowerFilename = originalFilename.toLowerCase();
  const baseWithoutExt = lowerFilename.replace(/\.[^.]+$/, '');
  const slug = normalizeSlug(baseWithoutExt);

  assetsByFilename[lowerFilename] = url;
  assetsBySlug[slug] = url;
  canonicalNameByFilename[lowerFilename] = originalFilename;
  canonicalNameBySlug[slug] = originalFilename;
}

// Mapa de alias exactos (nombres antiguos en Firestore, nombres cortos o slugs históricos -> .webp actual)
const SLUG_ALIASES = {
  // 13 productos principales de MOCK_PRODUCTS + referencias históricas
  'conejina-clasica': 'conejina-clasica.webp',
  'conejina-clasica-etiqueta-verde': 'conejina-clasica.webp',
  'conejina-etiqueta-verde': 'conejina-clasica.webp',
  'conejina-verde': 'conejina-clasica.webp',
  'paquete-clasico': 'conejina-clasica.webp',
  c2: 'conejina-clasica.webp',

  'conejina-especial': 'conejina-especial.webp',
  'conejina-especial-pellet-delgado': 'conejina-especial.webp',
  'conejina-pellet-delgado': 'conejina-especial.webp',
  'conejina-etiqueta-morada': 'conejina-especial.webp',
  'conejina-morada': 'conejina-especial.webp',
  'paquete-especial': 'conejina-especial.webp',
  c6: 'conejina-especial.webp',

  'conejina-premium': 'conejina-premium.webp',
  'conejina-premium-con-botanicos': 'conejina-premium.webp',
  'conejina-premium-botanica': 'conejina-premium.webp',
  'conejina-botanica': 'conejina-premium.webp',
  'conejina-etiqueta-roja': 'conejina-premium.webp',
  'conejina-roja': 'conejina-premium.webp',
  'paquete-premium': 'conejina-premium.webp',

  'heno-avena': 'heno-avena.webp',
  'heno-de-avena': 'heno-avena.webp',
  'heno-avena-selecto': 'heno-avena.webp',
  'heno-de-avena-selecto': 'heno-avena.webp',
  'heno-avena-silvestre': 'heno-avena.webp',
  c10: 'heno-avena.webp',

  'tubo-para-roer': 'tubo-para-roer.webp',
  'tubo-roer': 'tubo-para-roer.webp',
  'tubo-hierbas': 'tubo-para-roer.webp',
  'tubo-mix-hierbas': 'tubo-para-roer.webp',
  'tunel-recreativo': 'tubo-para-roer.webp',
  c3: 'tubo-para-roer.webp',

  'mix-botanico': 'mix-botanico.webp',
  'mix-ortiga': 'mix-botanico.webp',
  'mix-hierbas': 'mix-botanico.webp',
  c4: 'mix-botanico.webp',

  'arnes-conejo': 'arnes-conejo.webp',
  'arnes-ergonomico': 'arnes-conejo.webp',
  'arnes-paseo': 'arnes-conejo.webp',
  'arnes-de-paseo': 'arnes-conejo.webp',
  arnes: 'arnes-conejo.webp',
  c00: 'arnes-conejo.webp',

  'mix-flores-premium': 'mix-flores-premium.webp',
  'mix-de-flores-premium': 'mix-flores-premium.webp',
  'mix-flores': 'mix-flores-premium.webp',
  'flores-premium': 'mix-flores-premium.webp',

  'snack-tarta-premium': 'snack-tarta-premium.webp',
  'snack-tarta': 'snack-tarta-premium.webp',
  'tarta-premium': 'snack-tarta-premium.webp',
  'tarta-hierbas': 'snack-tarta-premium.webp',
  'tarta-finas-hierbas': 'snack-tarta-premium.webp',

  'pellets-alfalfa': 'pellets-alfalfa.webp',
  'pellet-alfalfa': 'pellets-alfalfa.webp',
  'pellets-de-alfalfa': 'pellets-alfalfa.webp',
  'heno-alfalfa': 'pellets-alfalfa.webp',

  'sustrato-nakai': 'sustrato-nakai.webp',
  'sustrato-biodegradable': 'sustrato-nakai.webp',
  'sustrato-absorbente': 'sustrato-nakai.webp',
  nakai: 'sustrato-nakai.webp',

  'henera-colgante': 'henera-colgante.webp',
  'henera-dispensadora': 'henera-colgante.webp',
  'henera-colgante-dispensadora': 'henera-colgante.webp',
  'henera-3-ventanas': 'henera-colgante.webp',
  'bolsa-henera': 'henera-colgante.webp',
  henera: 'henera-colgante.webp',

  // Activos adicionales en src/assets/*.webp
  'comparativa-conejinas': 'comparativa-conejinas.webp',
  'cepillo-mascotas': 'cepillo-mascotas.webp',
  'cepillo-autolimpieza': 'cepillo-mascotas.webp',
  cepillo: 'cepillo-mascotas.webp',
  'guante-cepillo': 'guante-cepillo.webp',
  'cortaunas-conejo': 'cortaunas-conejo.webp',
  'cortaunas-mascota': 'cortaunas-conejo.webp',
  cortaunas: 'cortaunas-conejo.webp',
  'cubo-calcio': 'cubo-calcio.webp',
  'cubos-calcio': 'cubo-calcio.webp',
  'cubos-de-calcio': 'cubo-calcio.webp',
  'piedra-sal-himalaya': 'piedra-sal-himalaya.webp',
  'piedra-sal': 'piedra-sal-himalaya.webp',
  'sal-himalaya': 'piedra-sal-himalaya.webp',
  'galleta-hierbas-rosas': 'galleta-hierbas-rosas.webp',
  'galleta-hierbas': 'galleta-hierbas-rosas.webp',
  'juguete-colgante-roer': 'juguete-colgante-roer.webp',
  'colgante-para-roer': 'juguete-colgante-roer.webp',
  'palitos-premium-roer': 'palitos-premium-roer.webp',
  'palitos-premium': 'palitos-premium-roer.webp',
  'snack-calendula': 'snack-calendula.webp',
  'snack-hibiscus': 'snack-hibiscus.webp',
  'snack-jamaica': 'snack-hibiscus.webp',
  'snack-kiwi': 'snack-kiwi.webp',
  'snack-manzana': 'snack-manzana.webp',
  'snack-manzanilla': 'snack-manzanilla.webp',
  'snack-mini-bites': 'snack-mini-bites.webp',
  'mini-bites': 'snack-mini-bites.webp',
  'snack-mix-lufa': 'snack-mix-lufa.webp',
  'mix-lufa': 'snack-mix-lufa.webp',
  'snack-mix-manzana': 'snack-mix-manzana.webp',
  'mix-galletas-manzana': 'snack-mix-manzana.webp',
  'snack-mix-tropical': 'snack-mix-tropical.webp',
  'mix-tropical': 'snack-mix-tropical.webp',
  'snack-platano': 'snack-platano.webp',
  'snack-rosas': 'snack-rosas.webp',
  'snack-zanahoria': 'snack-zanahoria.webp',
};

function stripViteHash(filename) {
  return filename.replace(VITE_HASH_SUFFIX_PATTERN, '');
}

function hasPhrase(slug, phrase) {
  if (!slug || !phrase) return false;
  return `-${slug}-`.includes(`-${phrase}-`);
}

function hasTokenPrefix(slug, prefix) {
  if (!slug || !prefix) return false;
  return slug.split('-').some((token) => token.startsWith(prefix));
}

// Reglas ordenadas de más específicas a más generales sobre el nombre/slug normalizado
const PRODUCT_KEYWORD_RULES = [
  {
    target: 'henera-colgante.webp',
    match: (s) =>
      hasPhrase(s, 'henera') ||
      hasPhrase(s, '3-ventanas') ||
      (hasPhrase(s, 'dispensadora') && hasPhrase(s, 'ventanas')),
  },
  {
    target: 'sustrato-nakai.webp',
    match: (s) => hasPhrase(s, 'nakai') || hasPhrase(s, 'sustrato'),
  },
  {
    target: 'arnes-conejo.webp',
    match: (s) => hasPhrase(s, 'arnes') || (hasPhrase(s, 'paseo') && hasPhrase(s, 'correa')),
  },
  {
    target: 'comparativa-conejinas.webp',
    match: (s) => hasPhrase(s, 'comparativa') && hasTokenPrefix(s, 'conejina'),
  },
  {
    target: 'conejina-clasica.webp',
    match: (s) =>
      (hasPhrase(s, 'conejina') &&
        (hasPhrase(s, 'clasica') || hasPhrase(s, 'clasico') || hasPhrase(s, 'verde'))) ||
      (hasPhrase(s, 'paquete') && (hasPhrase(s, 'clasico') || hasPhrase(s, 'clasica'))),
  },
  {
    target: 'conejina-especial.webp',
    match: (s) =>
      (hasPhrase(s, 'conejina') &&
        (hasPhrase(s, 'especial') ||
          hasPhrase(s, 'pellet-delgado') ||
          hasPhrase(s, 'morada'))) ||
      (hasPhrase(s, 'paquete') && hasPhrase(s, 'especial')) ||
      hasPhrase(s, 'pellet-delgado'),
  },
  {
    target: 'conejina-premium.webp',
    match: (s) =>
      (hasPhrase(s, 'conejina') &&
        (hasPhrase(s, 'premium') || hasTokenPrefix(s, 'botanic') || hasPhrase(s, 'roja'))) ||
      (hasPhrase(s, 'paquete') && hasPhrase(s, 'premium')),
  },
  {
    target: 'tubo-para-roer.webp',
    match: (s) => hasPhrase(s, 'tubo') || hasPhrase(s, 'tunel'),
  },
  {
    target: 'snack-tarta-premium.webp',
    match: (s) => hasPhrase(s, 'tarta'),
  },
  {
    target: 'snack-mix-lufa.webp',
    match: (s) => hasPhrase(s, 'lufa'),
  },
  {
    target: 'snack-mix-manzana.webp',
    match: (s) =>
      hasPhrase(s, 'snack-mix-manzana') ||
      (hasTokenPrefix(s, 'galleta') && hasPhrase(s, 'manzana')),
  },
  {
    target: 'snack-mix-tropical.webp',
    match: (s) => hasPhrase(s, 'tropical'),
  },
  {
    target: 'galleta-hierbas-rosas.webp',
    match: (s) => hasTokenPrefix(s, 'galleta'),
  },
  {
    target: 'juguete-colgante-roer.webp',
    match: (s) =>
      hasPhrase(s, 'juguete-colgante') || (hasPhrase(s, 'colgante') && hasPhrase(s, 'roer')),
  },
  {
    target: 'palitos-premium-roer.webp',
    match: (s) => hasPhrase(s, 'palitos'),
  },
  {
    target: 'snack-mini-bites.webp',
    match: (s) => hasPhrase(s, 'mini-bites') || hasPhrase(s, 'bites'),
  },
  {
    target: 'mix-flores-premium.webp',
    match: (s) =>
      (hasPhrase(s, 'mix') && hasPhrase(s, 'flores')) ||
      hasPhrase(s, 'flores-premium') ||
      (hasPhrase(s, 'diente-de-leon') && hasPhrase(s, 'calendula')),
  },
  {
    target: 'mix-botanico.webp',
    match: (s) =>
      hasPhrase(s, 'mix-botanico') ||
      (hasPhrase(s, 'mix') &&
        (hasTokenPrefix(s, 'botanic') ||
          hasPhrase(s, 'ortiga') ||
          hasPhrase(s, 'menta') ||
          hasPhrase(s, 'diente-de-leon'))) ||
      hasPhrase(s, 'ortiga') ||
      (hasPhrase(s, 'vitamina-c') &&
        (hasPhrase(s, 'cuyos') || hasPhrase(s, 'cobayas') || hasPhrase(s, 'cobaya'))),
  },
  {
    target: 'pellets-alfalfa.webp',
    match: (s) => hasPhrase(s, 'alfalfa'),
  },
  {
    target: 'heno-avena.webp',
    match: (s) => hasPhrase(s, 'heno-avena') || hasPhrase(s, 'avena') || hasPhrase(s, 'heno'),
  },
  {
    target: 'guante-cepillo.webp',
    match: (s) => hasPhrase(s, 'guante'),
  },
  {
    target: 'cepillo-mascotas.webp',
    match: (s) => hasPhrase(s, 'cepillo'),
  },
  {
    target: 'cortaunas-conejo.webp',
    match: (s) => hasPhrase(s, 'cortaunas'),
  },
  {
    target: 'cubo-calcio.webp',
    match: (s) => hasTokenPrefix(s, 'cubo') && hasPhrase(s, 'calcio'),
  },
  {
    target: 'piedra-sal-himalaya.webp',
    match: (s) => hasPhrase(s, 'himalaya') || (hasPhrase(s, 'piedra') && hasPhrase(s, 'sal')),
  },
  {
    target: 'snack-hibiscus.webp',
    match: (s) => hasPhrase(s, 'hibiscus') || hasPhrase(s, 'jamaica'),
  },
  {
    target: 'snack-kiwi.webp',
    match: (s) => hasPhrase(s, 'kiwi'),
  },
  {
    target: 'snack-platano.webp',
    match: (s) => hasPhrase(s, 'platano'),
  },
  {
    target: 'snack-zanahoria.webp',
    match: (s) => hasPhrase(s, 'zanahoria'),
  },
  {
    target: 'snack-manzanilla.webp',
    match: (s) => hasPhrase(s, 'manzanilla'),
  },
  {
    target: 'snack-calendula.webp',
    match: (s) => hasPhrase(s, 'calendula'),
  },
  {
    target: 'snack-manzana.webp',
    match: (s) => hasPhrase(s, 'manzana'),
  },
  {
    target: 'snack-rosas.webp',
    match: (s) => hasPhrase(s, 'snack') && (hasPhrase(s, 'rosas') || hasPhrase(s, 'rosa')),
  },
  {
    target: 'conejina-especial.webp',
    match: (s) =>
      hasPhrase(s, 'conejina') ||
      (hasPhrase(s, 'pienso') && hasTokenPrefix(s, 'conejo')) ||
      hasPhrase(s, 'pack-ahorro'),
  },
];

function matchCanonicalByKeywords(text) {
  const slug = normalizeSlug(text);
  if (!slug) return null;

  if (canonicalNameBySlug[slug] && slug !== 'logo') {
    return canonicalNameBySlug[slug];
  }
  if (SLUG_ALIASES[slug]) {
    return SLUG_ALIASES[slug];
  }

  for (const rule of PRODUCT_KEYWORD_RULES) {
    if (rule.match(slug) && canonicalNameByFilename[rule.target.toLowerCase()]) {
      return canonicalNameByFilename[rule.target.toLowerCase()];
    }
  }
  return null;
}

function extractImageAndName(imageValue, productName) {
  const raw =
    typeof imageValue === 'string'
      ? imageValue
      : imageValue?.imageUrl || imageValue?.imagen || imageValue?.image || imageValue?.foto || '';

  const effectiveName =
    typeof productName === 'string' && productName.trim()
      ? productName.trim()
      : typeof imageValue === 'object' && imageValue !== null
        ? String(
            imageValue.name || imageValue.nombre || imageValue.title || imageValue.label || ''
          ).trim()
        : '';

  return {
    trimmed: String(raw || '').trim(),
    effectiveName,
  };
}

function isDirectExternalImage(trimmed) {
  if (!trimmed) return false;
  if (trimmed.startsWith('blob:')) return true;
  if (trimmed.startsWith('data:')) {
    return !trimmed.toLowerCase().startsWith('data:image/svg');
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return !PLACEHOLDER_HOST_PATTERN.test(trimmed);
  }
  return false;
}

function resolveCanonicalAssetName(trimmed, effectiveName) {
  let rawSlug = '';
  let isFallbackLogoInput = false;

  if (trimmed && !trimmed.toLowerCase().startsWith('data:image/svg')) {
    const cleanPath = trimmed.split('?')[0].split('#')[0];
    const rawFilename = cleanPath.split('/').pop() || '';
    const lowerFilename = rawFilename.toLowerCase();

    if (!lowerFilename.endsWith('.svg')) {
      const rawBase = lowerFilename.replace(/\.[^.]+$/, '');
      rawSlug = normalizeSlug(rawBase);

      if (lowerFilename === 'logo.png' || rawSlug === 'logo') {
        isFallbackLogoInput = true;
      } else {
        // 1. Nombre exacto en src/assets/
        if (canonicalNameByFilename[lowerFilename]) {
          return canonicalNameByFilename[lowerFilename];
        }

        // 2. Slug exacto o alias ANTES de quitar sufijo Vite (evita truncar palabras de 8 letras como -colgante o -especial)
        if (canonicalNameBySlug[rawSlug]) {
          return canonicalNameBySlug[rawSlug];
        }
        if (SLUG_ALIASES[rawSlug] && canonicalNameByFilename[SLUG_ALIASES[rawSlug]]) {
          return canonicalNameByFilename[SLUG_ALIASES[rawSlug]];
        }

        // 3. Reintento tras limpiar sufijo de hash de Vite (-AbCd1234.ext)
        const dehashedLower = stripViteHash(rawFilename).toLowerCase();
        if (dehashedLower !== lowerFilename) {
          const dehashedSlug = normalizeSlug(dehashedLower.replace(/\.[^.]+$/, ''));
          if (dehashedLower === 'logo.png' || dehashedSlug === 'logo') {
            isFallbackLogoInput = true;
          } else {
            if (canonicalNameByFilename[dehashedLower]) {
              return canonicalNameByFilename[dehashedLower];
            }
            if (canonicalNameBySlug[dehashedSlug]) {
              return canonicalNameBySlug[dehashedSlug];
            }
            if (
              SLUG_ALIASES[dehashedSlug] &&
              canonicalNameByFilename[SLUG_ALIASES[dehashedSlug]]
            ) {
              return canonicalNameByFilename[SLUG_ALIASES[dehashedSlug]];
            }
          }
        }
      }
    }
  }

  // 4. Resolver mediante productName (slug exacto, alias o palabras clave del producto)
  if (effectiveName) {
    const byProductName = matchCanonicalByKeywords(effectiveName);
    if (byProductName) {
      return byProductName;
    }
  }

  // 5. Último intento por palabras clave sobre el propio nombre/slug del archivo antiguo
  if (rawSlug && !isFallbackLogoInput) {
    const byRawSlug = matchCanonicalByKeywords(rawSlug);
    if (byRawSlug) {
      return byRawSlug;
    }
  }

  if (isFallbackLogoInput) {
    return canonicalNameByFilename['logo.png'] || 'Logo.png';
  }

  return null;
}

/**
 * Convierte cualquier referencia de imagen en un valor persistible seguro para Firestore/localStorage:
 * - URLs remotas reales (Cloudinary https://...) se conservan intactas.
 * - Rutas locales, nombres antiguos o compilados de Vite se normalizan al archivo canónico (.webp) en src/assets/.
 */
export function toCanonicalImageValue(imageValue, productName = '') {
  const { trimmed, effectiveName } = extractImageAndName(imageValue, productName);
  if (!trimmed && !effectiveName) return '';

  if (isDirectExternalImage(trimmed)) {
    return trimmed;
  }

  const matchedCanonical = resolveCanonicalAssetName(trimmed, effectiveName);
  if (matchedCanonical) {
    return matchedCanonical;
  }

  if (!trimmed) return '';
  const cleanPath = trimmed.split('?')[0].split('#')[0];
  return cleanPath.split('/').pop() || '';
}

/**
 * Resuelve cualquier valor de imagen o producto a su activo compilado en src/assets/ (o URL remota válida).
 */
export function resolveImage(imageValue, productName = '') {
  const { trimmed, effectiveName } = extractImageAndName(imageValue, productName);

  if (isDirectExternalImage(trimmed)) {
    return trimmed;
  }

  const matchedCanonical = resolveCanonicalAssetName(trimmed, effectiveName);
  if (matchedCanonical) {
    const resolvedUrl = assetsByFilename[matchedCanonical.toLowerCase()];
    if (resolvedUrl) {
      return resolvedUrl;
    }
  }

  return logoImg;
}

export const resolveProductImage = resolveImage;

export default resolveImage;
