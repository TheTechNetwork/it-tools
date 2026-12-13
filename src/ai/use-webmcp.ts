import { useStorage } from '@vueuse/core';
import { watch } from 'vue';
import { getModelContext, registerWebMcpTools } from './webmcp';

// The visitor's choice, kept in this browser only. On by default: the tools run
// in the page, so an agent using them sends nothing anywhere.
export const webMcpEnabled = useStorage('ai--webmcp-enabled', true);

export function isWebMcpSupported(): boolean {
  return getModelContext() !== undefined;
}

// Called once from App.vue: registers the tools while the setting is on, and
// unregisters them as soon as the visitor turns it off on the About page.
export function useWebMcp() {
  let controller: AbortController | undefined;

  watch(webMcpEnabled, (enabled) => {
    controller?.abort();
    controller = undefined;

    const modelContext = getModelContext();
    if (!enabled || !modelContext) {
      return;
    }

    controller = new AbortController();
    registerWebMcpTools(modelContext, controller.signal).catch((error: unknown) => {
      // A permissions policy can forbid it (NotAllowedError); the site works the same without it.
      console.warn('Could not offer the tools to the browser\'s AI agent:', error);
    });
  }, { immediate: true });
}
