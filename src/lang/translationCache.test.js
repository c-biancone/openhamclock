import { describe, it, expect } from 'vitest';
import i18next from 'i18next';
import { installTranslationCache } from './translationCache.js';

async function makeI18n() {
  const i18n = i18next.createInstance();
  await i18n.init({
    lng: 'en',
    fallbackLng: 'en',
    resources: {
      en: { translation: { hi: 'Hello {{name}}', n: 'one' } },
      fr: { translation: { hi: 'Salut {{name}}' } },
    },
    interpolation: { escapeValue: false },
  });
  installTranslationCache(i18n);
  return i18n;
}

describe('translation cache', () => {
  it('returns the same results as i18next, per options', async () => {
    const i18n = await makeI18n();
    expect(i18n.t('hi', { name: 'A' })).toBe('Hello A');
    expect(i18n.t('hi', { name: 'B' })).toBe('Hello B');
    expect(i18n.t('hi', { name: 'A' })).toBe('Hello A');
    expect(i18n.getFixedT()('n')).toBe('one');
  });

  it('follows language changes and added resources', async () => {
    const i18n = await makeI18n();
    expect(i18n.t('hi', { name: 'A' })).toBe('Hello A');
    await i18n.changeLanguage('fr');
    expect(i18n.t('hi', { name: 'A' })).toBe('Salut A');
    i18n.addResource('fr', 'translation', 'hi', 'Bonjour {{name}}');
    expect(i18n.t('hi', { name: 'A' })).toBe('Bonjour A');
  });
});
