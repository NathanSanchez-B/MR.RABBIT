import { useEffect } from 'react';

const SITE_ORIGIN = 'https://mrrabbitmexico.com.mx';
const DEFAULT_TITLE = 'MR. RABBIT | Nutrición Botánica para Conejos y Cuyos';
const DEFAULT_DESCRIPTION =
  'Tienda especializada en alimentación botánica natural, Conejina Clásica, Especial y Premium, henos selectos y paquetes configurables con envío gratis para conejos y cuyos en México.';

function normalizeCanonicalPath(path) {
  if (!path || path === '/') return '/';
  const clean = String(path).split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return '/';
  return `/${clean.replace(/^\/+|\/+$/g, '')}`;
}

function setMetaContent(selector, attributeName, attributeValue, content) {
  if (typeof document === 'undefined' || !content) return;
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attributeName, attributeValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Actualiza dinámicamente <title>, meta description, OpenGraph URL/título y <link rel="canonical">.
 */
export function usePageMeta({ title, description, path }) {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const resolvedTitle = title ? `${title} | MR. RABBIT México` : DEFAULT_TITLE;
    const resolvedDescription = description || DEFAULT_DESCRIPTION;
    const canonicalUrl = `${SITE_ORIGIN}${normalizeCanonicalPath(
      path ?? window.location.pathname
    )}`;

    document.title = resolvedTitle;

    setMetaContent('meta[name="description"]', 'name', 'description', resolvedDescription);
    setMetaContent('meta[property="og:title"]', 'property', 'og:title', resolvedTitle);
    setMetaContent(
      'meta[property="og:description"]',
      'property',
      'og:description',
      resolvedDescription
    );
    setMetaContent('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaContent('meta[name="twitter:title"]', 'name', 'twitter:title', resolvedTitle);
    setMetaContent(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      resolvedDescription
    );

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
  }, [title, description, path]);
}
