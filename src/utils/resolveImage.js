import logoImg from '../assets/Logo.png';

const assetModules = import.meta.glob('../assets/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

const assetsByFilename = {};
const assetsBySlug = {};
const canonicalNameByFilename = {};

// Sufijo de hash que Vite agrega al compilar activos (ej. conejina-clasica-BESZpg7N.jpg)
const VITE_HASH_SUFFIX_PATTERN = /-[A-Za-z0-9_-]{8}(?=\.[^.]+$)/;

for (const [path, url] of Object.entries(assetModules)) {
  const originalFilename = path.split('/').pop();
  const lowerFilename = originalFilename.toLowerCase();
  const slug = lowerFilename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, '-');
  assetsByFilename[lowerFilename] = url;
  assetsBySlug[slug] = url;
  canonicalNameByFilename[lowerFilename] = originalFilename;
}

function stripViteHash(filename) {
  return filename.replace(VITE_HASH_SUFFIX_PATTERN, '');
}

/**
 * Convierte cualquier referencia de imagen en un valor persistible seguro para Firestore/localStorage:
 * - URLs remotas (Cloudinary https://...) se conservan intactas.
 * - Rutas locales o compiladas de Vite (/src/assets/foo.jpg o /assets/foo-AbCd1234.jpg)
 *   se normalizan al nombre canónico del archivo (ej. 'conejina-clasica.jpg').
 */
export function toCanonicalImageValue(input) {
  const raw =
    typeof input === 'string'
      ? input
      : input?.imageUrl || input?.imagen || input?.image || input?.foto || '';

  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  const cleanPath = trimmed.split('?')[0].split('#')[0];
  const rawFilename = cleanPath.split('/').pop() || '';
  const dehashedLower = stripViteHash(rawFilename).toLowerCase();

  if (canonicalNameByFilename[dehashedLower]) {
    return canonicalNameByFilename[dehashedLower];
  }

  const rawLower = rawFilename.toLowerCase();
  if (canonicalNameByFilename[rawLower]) {
    return canonicalNameByFilename[rawLower];
  }

  const slug = dehashedLower.replace(/\.[^.]+$/, '').replace(/[_-]+/g, '-');
  if (assetsBySlug[slug]) {
    const matchedKey = Object.keys(assetsByFilename).find((k) => assetsByFilename[k] === assetsBySlug[slug]);
    if (matchedKey && canonicalNameByFilename[matchedKey]) {
      return canonicalNameByFilename[matchedKey];
    }
  }

  return stripViteHash(rawFilename);
}

export function resolveProductImage(input) {
  const raw =
    typeof input === 'string'
      ? input
      : input?.imageUrl || input?.imagen || input?.image || input?.foto || '';

  const trimmed = String(raw || '').trim();

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  if (trimmed) {
    const cleanPath = trimmed.split('?')[0].split('#')[0];
    const rawFilename = cleanPath.split('/').pop() || '';
    const lowerFilename = rawFilename.toLowerCase();

    if (assetsByFilename[lowerFilename]) {
      return assetsByFilename[lowerFilename];
    }

    // Limpiar sufijo de hash de Vite (-AbCd1234.ext) antes de buscar en el mapa de activos actuales
    const dehashedFilename = stripViteHash(rawFilename).toLowerCase();
    if (assetsByFilename[dehashedFilename]) {
      return assetsByFilename[dehashedFilename];
    }

    const slug = dehashedFilename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, '-');
    if (assetsBySlug[slug]) {
      return assetsBySlug[slug];
    }

    // Si es una ruta compilada /assets/... que no está en el glob de src/assets, permitirla directamente
    if (trimmed.startsWith('/assets/')) {
      return trimmed;
    }
  }

  return logoImg;
}
