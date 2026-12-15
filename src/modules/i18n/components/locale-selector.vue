<script setup lang="ts">
import { setLocale, supportedLocales } from '@/plugins/i18n.plugin';

const { locale } = useI18n();
const selectedLocale = computed({
  get: () => locale.value,
  set: value => setLocale(value),
});

const localesLong: Record<string, string> = {
  en: 'English',
  de: 'Deutsch',
  es: 'Español',
  fr: 'Français',
  no: 'Norwegian',
  pt: 'Português',
  ru: 'Русский',
  uk: 'Українська',
  zh: '中文',
  vi: 'Tiếng Việt',
};

const localeOptions = computed(() =>
  supportedLocales.map(locale => ({
    label: localesLong[locale] ?? locale,
    value: locale,
  })),
);
</script>

<template>
  <c-select
    v-model:value="selectedLocale"
    :options="localeOptions"
    placeholder="Select a language"
    w-100px
  />
</template>
