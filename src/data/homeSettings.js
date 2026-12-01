export const DEFAULT_HOME_SETTINGS = {
  heroTitle: 'ALIMENTO BOTÁNICO REAL PARA CONEJOS Y CUYOS.',
  heroSubtitle:
    'Desde nuestra línea de Conejina Clásica, Especial y Premium enriquecida con caléndula, rosa de castilla y manzanilla, hasta henos frescos de corte selecto y paquetes configurables con envío gratis.',
  sections: {
    novedades: true,
    comparativa: true,
    paquetes: true,
    categorias: true,
    mayoreoBanner: true
  }
};

export function normalizeHomeSettings(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      heroTitle: DEFAULT_HOME_SETTINGS.heroTitle,
      heroSubtitle: DEFAULT_HOME_SETTINGS.heroSubtitle,
      sections: { ...DEFAULT_HOME_SETTINGS.sections }
    };
  }

  const rawSections = raw.sections && typeof raw.sections === 'object' ? raw.sections : {};

  return {
    heroTitle:
      typeof raw.heroTitle === 'string' && raw.heroTitle.trim()
        ? raw.heroTitle.trim()
        : DEFAULT_HOME_SETTINGS.heroTitle,
    heroSubtitle:
      typeof raw.heroSubtitle === 'string' && raw.heroSubtitle.trim()
        ? raw.heroSubtitle.trim()
        : DEFAULT_HOME_SETTINGS.heroSubtitle,
    sections: {
      novedades:
        typeof rawSections.novedades === 'boolean'
          ? rawSections.novedades
          : DEFAULT_HOME_SETTINGS.sections.novedades,
      comparativa:
        typeof rawSections.comparativa === 'boolean'
          ? rawSections.comparativa
          : DEFAULT_HOME_SETTINGS.sections.comparativa,
      paquetes:
        typeof rawSections.paquetes === 'boolean'
          ? rawSections.paquetes
          : DEFAULT_HOME_SETTINGS.sections.paquetes,
      categorias:
        typeof rawSections.categorias === 'boolean'
          ? rawSections.categorias
          : DEFAULT_HOME_SETTINGS.sections.categorias,
      mayoreoBanner:
        typeof rawSections.mayoreoBanner === 'boolean'
          ? rawSections.mayoreoBanner
          : DEFAULT_HOME_SETTINGS.sections.mayoreoBanner
    }
  };
}
