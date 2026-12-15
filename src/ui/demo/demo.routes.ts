import type { RouteRecordRaw } from 'vue-router';
import DemoHome from './demo-home.page.vue';

// Lazy: each demo page (and what it pulls in, e.g. markdown-it for
// c-markdown) loads only when its route is opened, never on startup.
const demoPages = import.meta.glob('../*/*.demo.vue');

export const demoRoutes = Object.entries(demoPages).map(([demoComponentPath, loadDemoComponent]) => {
  const [, , fileName] = demoComponentPath.split('/');
  const demoComponentName = fileName?.split('.').shift() ?? 'unknown';

  return {
    path: demoComponentName,
    name: demoComponentName,
    component: loadDemoComponent,
  } as RouteRecordRaw;
});

export const routes = [
  {
    path: '/c-lib',
    name: 'c-lib',
    children: [
      {
        path: '',
        name: 'c-lib-index',
        component: DemoHome,
      },
      ...demoRoutes,
    ],
    component: () => import('./demo-wrapper.vue'),
  },
];
