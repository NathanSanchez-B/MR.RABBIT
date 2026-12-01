const CHUNK_RELOAD_KEY = 'mr_rabbit_chunk_reload_path';

export function isDynamicChunkError(error) {
  const name = String(error?.name || '');
  const msg = String(error?.message || error || '');
  return (
    name === 'ChunkLoadError' ||
    /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk|Loading CSS chunk|Unable to preload CSS|error loading dynamically imported module/i.test(
      msg
    )
  );
}

export function canAutoReloadChunk() {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(CHUNK_RELOAD_KEY) !== window.location.pathname;
  } catch {
    return false;
  }
}

export function tryAutoReloadOnChunkError(error) {
  if (!isDynamicChunkError(error) || typeof window === 'undefined') {
    return false;
  }
  try {
    const currentPath = window.location.pathname;
    if (window.sessionStorage.getItem(CHUNK_RELOAD_KEY) !== currentPath) {
      window.sessionStorage.setItem(CHUNK_RELOAD_KEY, currentPath);
      window.location.reload();
      return true;
    }
  } catch {
    // En modo privado estricto sin sessionStorage, evitar bucles infinitos de recarga
  }
  return false;
}

export function clearChunkReloadMarker() {
  if (typeof window === 'undefined') return;
  try {
    if (window.sessionStorage.getItem(CHUNK_RELOAD_KEY) === window.location.pathname) {
      window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
    }
  } catch {
    // noop
  }
}

export function forceManualReload() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    // noop
  }
  window.location.reload();
}
