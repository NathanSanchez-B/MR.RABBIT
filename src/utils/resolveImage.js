import logoImg from '../assets/logo.png';

const assetModules = import.meta.glob('../assets/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

const assetsByFilename = {};
const assetsBySlug = {};

for (const [path, url] of Object.entries(assetModules)) {
  const filename = path.split('/').pop().toLowerCase();
  const slug = filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, '-');
  assetsByFilename[filename] = url;
  assetsBySlug[slug] = url;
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
    const filename = cleanPath.split('/').pop().toLowerCase();

    if (assetsByFilename[filename]) {
      return assetsByFilename[filename];
    }

    const slug = filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, '-');
    if (assetsBySlug[slug]) {
      return assetsBySlug[slug];
    }
  }

  return logoImg;
}
