import type { GlobalTheme } from 'naive-ui';
import { shallowRef } from 'vue';

// naive-ui's dark theme bundles every component's dark styles (about 100 KB
// minified). Light mode never needs it, so it is a separate chunk, loaded
// only once dark mode is on: main.ts waits for it before the first render
// when the page starts dark, and App.vue loads it when the visitor switches.
export const darkTheme = shallowRef<GlobalTheme | null>(null);

let loading: Promise<GlobalTheme> | undefined;

export function loadDarkTheme(): Promise<GlobalTheme> {
  loading ??= import('naive-ui/es/themes/dark').then(({ darkTheme: theme }) => {
    darkTheme.value = theme;
    return theme;
  });
  return loading;
}
