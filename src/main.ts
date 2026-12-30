import { createHead } from '@unhead/vue/client';
import { createPinia } from 'pinia';
import { createApp } from 'vue';

import App from './App.vue';
import { config } from './config';
import { loadDarkTheme } from './plugins/dark-theme';
import { i18nPlugin, setLocale } from './plugins/i18n.plugin';

import { naive } from './plugins/naive.plugin';

import router from './router';
import { useStyleStore } from './stores/style.store';
import { countVisits } from './visits/visits';

// Installs `global`/`process` shims that browserified deps (e.g.
// crypto-browserify via bcryptjs) reference at chunk-eval time. This runs
// during main.ts evaluation — before the app mounts and before any lazily
// loaded tool chunk can evaluate — which is all that is required.
import './polyfills/node-globals';
import 'virtual:uno.css';

// The service worker is registered and its update lifecycle handled by the
// <PwaReloadPrompt /> component (via useRegisterSW), which surfaces a
// user-controlled reload prompt instead of the previous silent auto-update.

const app = createApp(App);

const pinia = createPinia();
app.use(pinia);
app.use(createHead());
app.use(i18nPlugin);
// Before the router starts, or the first page is missed.
countVisits(router, config.visits, config.app.baseUrl);
app.use(router);
app.use(naive);

// A language other than English, and the dark theme, are fetched on demand:
// load what the page starts with before mounting, so the first render is
// already in that language and theme.
Promise.allSettled([
  setLocale(localStorage.getItem('locale')),
  useStyleStore(pinia).isDarkTheme ? loadDarkTheme() : undefined,
]).finally(() => app.mount('#app'));
