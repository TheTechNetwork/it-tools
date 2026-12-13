<script setup lang="ts">
import { useHead } from '@unhead/vue';
import { darkTheme, NGlobalStyle, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { RouterView, useRoute } from 'vue-router';
import { useWebMcp } from './ai/use-webmcp';
import { layouts } from './layouts';
import { useStyleStore } from './stores/style.store';
import { darkThemeOverrides, lightThemeOverrides } from './themes';

const route = useRoute();
const layout = computed(() => route?.meta?.layout ?? layouts.base);
const styleStore = useStyleStore();

const theme = computed(() => (styleStore.isDarkTheme ? darkTheme : null));
const themeOverrides = computed(() => (styleStore.isDarkTheme ? darkThemeOverrides : lightThemeOverrides));

// Canonical URL of every page: this host and the route's path, no query or hash.
useHead(computed(() => {
  const url = new URL(route.path, window.location.origin).href;
  return { link: [{ rel: 'canonical', href: url }], meta: [{ property: 'og:url', content: url }] };
}));

// Lets the browser's AI agent use the tools, only if the visitor turned it on.
useWebMcp();

const { locale } = useI18n();

syncRef(
  locale,
  useStorage('locale', locale),
  { transform: { ltr: left => left, rtl: right => right ?? '' } },
);
</script>

<template>
  <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
    <NGlobalStyle />
    <NMessageProvider placement="bottom">
      <NNotificationProvider placement="bottom-right">
        <component :is="layout">
          <RouterView />
        </component>
        <PwaReloadPrompt />
      </NNotificationProvider>
    </NMessageProvider>
  </n-config-provider>
</template>

<style>
body {
  min-height: 100%;
  margin: 0;
  padding: 0;
}

html {
  height: 100%;
  margin: 0;
  padding: 0;
}

* {
  box-sizing: border-box;
}
</style>
