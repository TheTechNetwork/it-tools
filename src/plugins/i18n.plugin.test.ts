import { describe, expect, it } from 'vitest';
import { createApp } from 'vue';
import { useI18n } from 'vue-i18n';
import { i18nPlugin, setLocale, supportedLocales, translate } from './i18n.plugin';

interface I18n {
  locale: { value: string };
  t: (key: string) => string;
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
});
