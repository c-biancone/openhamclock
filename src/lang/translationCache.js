/**
 * Translation cache — remembers t() results.
 *
 * Panels call t() for every label on every render, and i18next resolves
 * each key from scratch (namespaces, fallbacks, interpolation). On a slow
 * board that was about a fifth of each dashboard redraw. Results are cached
 * per language, key and options, for string results with simple options
 * only, and the cache is dropped whenever the language or the loaded
 * resources change.
 */
const MAX_ENTRIES = 20000;

const isSimple = (v) => v == null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean';

function cacheKey(lang, args) {
  const [key, opts, ...rest] = args;
  if (rest.length) return null;
  if (typeof key !== 'string' && !(Array.isArray(key) && key.every((k) => typeof k === 'string'))) return null;
  if (opts !== undefined && typeof opts !== 'string') {
    if (opts === null || typeof opts !== 'object' || opts.returnObjects || opts.returnDetails) return null;
    for (const k in opts) {
      const v = opts[k];
      if (isSimple(v)) continue;
      if (Array.isArray(v) && v.every(isSimple)) continue;
      return null;
    }
  }
  return JSON.stringify([lang, key, opts]);
}

export function installTranslationCache(i18n) {
  if (i18n.__ohcTranslationCache) return;
  i18n.__ohcTranslationCache = true;

  const cache = new Map();
  const clear = () => cache.clear();
  const original = i18n.t.bind(i18n);

  i18n.t = (...args) => {
    const id = cacheKey(i18n.language, args);
    if (id === null) return original(...args);
    if (cache.has(id)) return cache.get(id);
    const result = original(...args);
    if (typeof result === 'string') {
      if (cache.size >= MAX_ENTRIES) cache.clear();
      cache.set(id, result);
    }
    return result;
  };

  i18n.on('languageChanged', clear);
  i18n.on('loaded', clear);
  i18n.on('added', clear);
  i18n.on('removed', clear);
  i18n.store?.on?.('added', clear);
  i18n.store?.on?.('removed', clear);
}

export default installTranslationCache;
