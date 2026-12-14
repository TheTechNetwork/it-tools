import type { LocationQueryRaw } from 'vue-router';
import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { useQueryParam, useQueryParamOrStorage } from './queryParams';

// useRouteQuery flushes its write queue on nextTick and then performs an async
// router navigation, so a macrotask flush is needed before asserting the query
async function flushRouteWrites() {
  await nextTick();
  await new Promise(resolve => setTimeout(resolve, 0));
}

async function withSetup<T>(composable: () => T, { initialQuery = {} }: { initialQuery?: LocationQueryRaw } = {}) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: defineComponent({ render: () => h('div') }) }],
  });

  await router.push({ path: '/', query: initialQuery });
  await router.isReady();

  let result!: T;
  const wrapper = mount(
    defineComponent({
      setup() {
        result = composable();
        return () => h('div');
      },
    }),
    { global: { plugins: [router] } },
  );

  return { result, router, wrapper };
}

describe('useQueryParam', () => {
  it('returns the default value when the query param is absent', async () => {
    const { result, wrapper } = await withSetup(() => useQueryParam({ name: 'q', defaultValue: 'fallback' }));

    expect(result.value).toBe('fallback');
    wrapper.unmount();
  });

  it('reads a string value from the query', async () => {
    const { result, wrapper } = await withSetup(
      () => useQueryParam({ name: 'q', defaultValue: 'fallback' }),
      { initialQuery: { q: 'from-query' } },
    );

    expect(result.value).toBe('from-query');
    wrapper.unmount();
  });

  it('parses a number value from the query', async () => {
    const { result, wrapper } = await withSetup(
      () => useQueryParam({ name: 'n', defaultValue: 0 }),
      { initialQuery: { n: '42' } },
    );

    expect(result.value).toBe(42);
    wrapper.unmount();
  });

  it('parses a boolean value from the query', async () => {
    const { result: truthy, wrapper: wrapperA } = await withSetup(
      () => useQueryParam({ name: 'b', defaultValue: false }),
      { initialQuery: { b: 'true' } },
    );
    expect(truthy.value).toBe(true);
    wrapperA.unmount();

    const { result: falsy, wrapper: wrapperB } = await withSetup(
      () => useQueryParam({ name: 'b', defaultValue: true }),
      { initialQuery: { b: 'false' } },
    );
    expect(falsy.value).toBe(false);
    wrapperB.unmount();
  });

  it('parses an object value from the query', async () => {
    const { result, wrapper } = await withSetup(
      () => useQueryParam<{ a: number }>({ name: 'o', defaultValue: { a: 0 } }),
      { initialQuery: { o: JSON.stringify({ a: 7 }) } },
    );

    expect(result.value).toEqual({ a: 7 });
    wrapper.unmount();
  });

  it('writes the value back to the route query', async () => {
    const { result, router, wrapper } = await withSetup(() => useQueryParam({ name: 'n', defaultValue: 0 }));

    result.value = 5;
    await flushRouteWrites();

    expect(router.currentRoute.value.query.n).toBe('5');
    expect(result.value).toBe(5);
    wrapper.unmount();
  });

  it('falls back to the string transformer for an unmapped default value type', async () => {
    // `typeof undefined` is 'undefined', which is not one of the mapped
    // transformer keys, so the string (identity) transformer is used and the
    // raw query string is returned unchanged.
    const { result, wrapper } = await withSetup(
      () => useQueryParam<string>({ name: 'q', defaultValue: undefined as unknown as string }),
      { initialQuery: { q: 'raw-string' } },
    );

    expect(result.value).toBe('raw-string');
    wrapper.unmount();
  });
});

describe('useQueryParamOrStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('returns the default value when neither query nor storage is set', async () => {
    const { result, wrapper } = await withSetup(
      () => useQueryParamOrStorage({ name: 'p', storageName: 'test-storage-a', defaultValue: 'fallback' }),
    );

    expect(result.value).toBe('fallback');
    wrapper.unmount();
  });

  it('prefers the query param over the stored value', async () => {
    window.localStorage.setItem('test-storage-b', 'from-storage');

    const { result, wrapper } = await withSetup(
      () => useQueryParamOrStorage({ name: 'p', storageName: 'test-storage-b', defaultValue: 'fallback' }),
      { initialQuery: { p: 'from-query' } },
    );

    expect(result.value).toBe('from-query');
    wrapper.unmount();
  });

  it('falls back to the stored value when the query param is absent', async () => {
    window.localStorage.setItem('test-storage-c', 'from-storage');

    const { result, wrapper } = await withSetup(
      () => useQueryParamOrStorage({ name: 'p', storageName: 'test-storage-c', defaultValue: 'fallback' }),
    );

    expect(result.value).toBe('from-storage');
    wrapper.unmount();
  });

  it('persists updates to both the route query and the storage', async () => {
    const { result, router, wrapper } = await withSetup(
      () => useQueryParamOrStorage({ name: 'n', storageName: 'test-storage-d', defaultValue: 0 }),
    );

    result.value = 9;
    await flushRouteWrites();

    expect(window.localStorage.getItem('test-storage-d')).toBe('9');
    expect(router.currentRoute.value.query.n).toBe('9');
    wrapper.unmount();
  });

  it('supports number values from the query', async () => {
    const { result, wrapper } = await withSetup(
      () => useQueryParamOrStorage({ name: 'n', storageName: 'test-storage-e', defaultValue: 0 }),
      { initialQuery: { n: '33' } },
    );

    expect(result.value).toBe(33);
    wrapper.unmount();
  });

  it('falls back to the string transformer for an unmapped default value type', async () => {
    // `typeof undefined` is 'undefined', which is not one of the mapped
    // transformer keys, so the string (identity) transformer is used and the
    // raw query string is returned unchanged.
    const { result, wrapper } = await withSetup(
      () => useQueryParamOrStorage<string>({ name: 'p', storageName: 'test-storage-f', defaultValue: undefined as unknown as string }),
      { initialQuery: { p: 'raw-string' } },
    );

    expect(result.value).toBe('raw-string');
    wrapper.unmount();
  });

  it('does not save a value that came from the query until the user changes it', async () => {
    window.localStorage.setItem('test-storage-g', 'from-storage');

    const { result, wrapper } = await withSetup(
      () => useQueryParamOrStorage({ name: 'p', storageName: 'test-storage-g', defaultValue: 'fallback' }),
      { initialQuery: { p: 'from-a-shared-link' } },
    );
    await flushRouteWrites();

    expect(result.value).toBe('from-a-shared-link');
    expect(window.localStorage.getItem('test-storage-g')).toBe('from-storage');

    result.value = 'typed';
    await flushRouteWrites();
    expect(window.localStorage.getItem('test-storage-g')).toBe('typed');
    wrapper.unmount();
  });
});

describe('query param writes', () => {
  it('sees a written value at once, before the navigation lands', async () => {
    const { result, wrapper } = await withSetup(() => useQueryParam({ name: 'q', defaultValue: '' }));

    result.value = 'typed';
    expect(result.value).toBe('typed');
    wrapper.unmount();
  });

  it('writes two params set in the same tick, neither overwriting the other', async () => {
    const { result, router, wrapper } = await withSetup(() => ({
      a: useQueryParam({ name: 'a', defaultValue: '' }),
      b: useQueryParam({ name: 'b', defaultValue: '' }),
    }), { initialQuery: { keep: 'yes' } });

    result.a.value = 'one';
    result.b.value = 'two';
    await flushRouteWrites();

    expect(router.currentRoute.value.query).toEqual({ keep: 'yes', a: 'one', b: 'two' });
    wrapper.unmount();
  });

  it('removes the param from the URL when set back to the default', async () => {
    const { result, router, wrapper } = await withSetup(
      () => useQueryParam({ name: 'q', defaultValue: 'fallback' }),
      { initialQuery: { q: 'custom' } },
    );

    result.value = 'fallback';
    await flushRouteWrites();

    expect(router.currentRoute.value.query).toEqual({});
    wrapper.unmount();
  });

  it('reads the first value of a repeated param', async () => {
    const { result, wrapper } = await withSetup(
      () => useQueryParam({ name: 'q', defaultValue: '' }),
      { initialQuery: { q: ['first', 'second'] } },
    );

    expect(result.value).toBe('first');
    wrapper.unmount();
  });

  it('follows the URL when it changes', async () => {
    const { result, router, wrapper } = await withSetup(() => useQueryParam({ name: 'q', defaultValue: '' }));

    await router.replace({ query: { q: 'from-url' } });
    await nextTick();

    expect(result.value).toBe('from-url');
    wrapper.unmount();
  });
});
