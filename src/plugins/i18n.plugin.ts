import type { Plugin } from 'vue';
import { get } from '@vueuse/core';
import { createI18n } from 'vue-i18n';
import en from '../../locales/en.yml';

// Only English (the default and the fallback for missing keys) ships in the
// startup bundle; every other language is fetched when it is first chosen.
const localeLoaders = import.meta.glob<{ default: Record<string, unknown> }>([
  '../../locales/*.yml',
  '!../../locales/en.yml',
]);

export const supportedLocales = [
  'en',
  ...Object.keys(localeLoaders).map(path => path.split('/').pop()!.replace(/\.yml$/, '')),
].sort();

type LocaleMessages = Record<string, unknown>;

const i18n = createI18n<[LocaleMessages], string, false>({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages: { en },
});

const loadedLocales = new Set(['en']);

// Switches the app to `locale`, loading its messages first. An unknown
// locale (e.g. a stale value in local storage) keeps the current one.
export async function setLocale(locale: string | null | undefined) {
  if (!locale || !supportedLocales.includes(locale)) {
    return;
  }

  if (!loadedLocales.has(locale)) {
    const loader = localeLoaders[`../../locales/${locale}.yml`];
    const messages = await loader!();
    i18n.global.setLocaleMessage(locale, messages.default);
    loadedLocales.add(locale);
  }

  i18n.global.locale.value = locale;
}

export const i18nPlugin: Plugin = {
  install: (app) => {
    app.use(i18n);
  },
};

export function translate(localeKey: string) {
  const hasKey = i18n.global.te(localeKey, get(i18n.global.locale));
  return hasKey ? i18n.global.t(localeKey) : localeKey;
}
