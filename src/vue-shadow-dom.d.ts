// `vue-shadow-dom` registers <shadow-root> globally (`app.use(shadow)` in main.ts),
// so declare it for template type checking.
export {};

declare module 'vue' {
  interface GlobalComponents {
    ShadowRoot: typeof import('vue-shadow-dom')['ShadowRoot'];
  }
}
