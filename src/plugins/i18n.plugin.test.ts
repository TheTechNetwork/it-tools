import { describe, expect, it } from 'vitest';
import { createApp } from 'vue';
import { useI18n } from 'vue-i18n';
import { i18nPlugin, setLocale, supportedLocales, translate, ukrainianPluralRule } from './i18n.plugin';

interface I18n {
  locale: { value: string };
  t: (key: string, named?: Record<string, unknown>, plural?: number) => string;
  mergeLocaleMessage: (locale: string, messages: Record<string, unknown>) => void;
}

function withI18n<T>(read: (i18n: I18n) => T): T {
  let result!: T;
  const app = createApp({
    setup() {
      result = read(useI18n({ useScope: 'global' }) as unknown as I18n);
      return () => null;
    },
  });
  app.use(i18nPlugin);
  app.mount(document.createElement('div'));
  app.unmount();
  return result;
}

const currentLocale = () => withI18n(({ locale }) => locale.value);

describe('i18n plugin', () => {
  it('lists every locale file, English included', () => {
    expect(supportedLocales).toContain('en');
    expect(supportedLocales).toEqual(expect.arrayContaining(['de', 'fr', 'zh']));
  });

  it('starts in English', () => {
    expect(currentLocale()).toBe('en');
    expect(translate('home.categories.allTools')).toBe('All the tools');
  });

  it('loads a locale on demand and switches to it', async () => {
    await setLocale('fr');
    expect(currentLocale()).toBe('fr');
    expect(translate('home.categories.allTools')).toBe('Tous les outils');
  });

  it('ignores an unknown or empty locale', async () => {
    await setLocale('de');
    await setLocale('xx');
    await setLocale(null);
    expect(currentLocale()).toBe('de');
  });

  it('falls back to English for keys a locale lacks', async () => {
    // Every shipped locale is complete, so add a key that only English has.
    withI18n(({ mergeLocaleMessage }) => mergeLocaleMessage('en', { test: { onlyInEnglish: 'English only' } }));
    await setLocale('fr');
    expect(withI18n(({ t }) => t('test.onlyInEnglish'))).toBe('English only');
  });

  it('picks the Ukrainian plural form', () => {
    const forms = [1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 101, 111].map(n => ukrainianPluralRule(n, 3));
    expect(forms).toEqual([0, 1, 1, 2, 2, 2, 2, 0, 1, 2, 0, 2]);
    expect(ukrainianPluralRule(5, 2)).toBe(1);
  });

  it('uses the Ukrainian rule for Ukrainian messages', async () => {
    await setLocale('uk');
    const count = (n: number) => withI18n(({ t }) => t('tools.unicode-inspector.characterCount', { n }, n));
    expect([count(1), count(2), count(5), count(21)]).toEqual(['1 символ', '2 символи', '5 символів', '21 символ']);
  });
});
