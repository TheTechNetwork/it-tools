import { createHead } from '@unhead/vue/client';
import { createPinia } from 'pinia';
import { createApp } from 'vue';

import App from './App.vue';
import { i18nPlugin, setLocale } from './plugins/i18n.plugin';

import { naive } from './plugins/naive.plugin';

import router from './router';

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

app.use(createPinia());
app.use(createHead());
app.use(i18nPlugin);
app.use(router);
app.use(naive);

// A language other than English is fetched on demand: load the saved one
// before mounting, so the first render is already in that language.
setLocale(localStorage.getItem('locale')).finally(() => app.mount('#app'));
