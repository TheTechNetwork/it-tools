import type { Ref } from 'vue';
import type { Router } from 'vue-router';
import { useStorage } from '@vueuse/core';
import { computed, nextTick, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// Query changes made in the same tick, per router, written in one navigation:
// two params set together must not overwrite each other.
const pendingQueries = new WeakMap<Router, Record<string, string | undefined>>();

function queueQueryChange(router: Router, name: string, value: string | undefined) {
  let pending = pendingQueries.get(router);
  if (!pending) {
    const queue: Record<string, string | undefined> = {};
    pending = queue;
    pendingQueries.set(router, queue);
    nextTick(() => {
      pendingQueries.delete(router);
      const { query, hash } = router.currentRoute.value;
      // An undefined value removes the param from the URL.
      router.replace({ query: { ...query, ...queue }, hash });
    });
  }
  pending[name] = value;
}

// A query param as a string ref. The value is held locally so a read right
// after a write sees it (the navigation that updates the URL is async), and it
// follows the URL when that changes. The default is left out of the URL.
function useRouteQuery(name: string, defaultValue: string): Ref<string> {
  const route = useRoute();
  const router = useRouter();

  const read = () => {
    const value = route.query[name];
    return (Array.isArray(value) ? value[0] : value) ?? defaultValue;
  };

  const current = ref(read());
  watch(() => route.query[name], () => {
    current.value = read();
  });

  return computed({
    get: () => current.value,
    set(value) {
      current.value = value;
      queueQueryChange(router, name, value === defaultValue ? undefined : value);
    },
  });
}

const transformers = {
  number: {
    fromQuery: (value: string) => Number(value),
    toQuery: (value: number) => String(value),
  },
  string: {
    fromQuery: (value: string) => value,
    toQuery: (value: string) => value,
  },
  boolean: {
    fromQuery: (value: string) => value.toLowerCase() === 'true',
    toQuery: (value: boolean) => (value ? 'true' : 'false'),
  },
  object: {
    fromQuery: (value: string) => {
      return JSON.parse(value);
    },
    toQuery: (value: object) => JSON.stringify(value),
  },
};

export function useQueryParam<T>({ name, defaultValue }: { name: string; defaultValue: T }) {
  const type = typeof defaultValue;
  const transformer = transformers[type as keyof typeof transformers] ?? transformers.string;

  const proxy = useRouteQuery(name, transformer.toQuery(defaultValue as never));

  return computed<T>({
    get() {
      return transformer.fromQuery(proxy.value) as unknown as T;
    },
    set(value) {
      proxy.value = transformer.toQuery(value as never);
    },
  });
}

export function useQueryParamOrStorage<T>({ name, storageName, defaultValue }: { name: string; storageName: string; defaultValue: T }) {
  const type = typeof defaultValue;
  const transformer = transformers[type as keyof typeof transformers] ?? transformers.string;

  const storageRef = useStorage(storageName, defaultValue);
  const proxyDefaultValue = transformer.toQuery(defaultValue as never);
  const proxy = useRouteQuery(name, proxyDefaultValue);

  // A value from the URL is shown, but only saved once the user changes it:
  // a shared link must not change what later visits start with.
  const r = ref((proxy.value && proxy.value !== proxyDefaultValue
    ? transformer.fromQuery(proxy.value) as unknown as T
    : storageRef.value as T)) as Ref<T>;

  watch(r, (value) => {
    proxy.value = transformer.toQuery(value as never);
    storageRef.value = value as never;
  }, { deep: true });

  return r;
}
