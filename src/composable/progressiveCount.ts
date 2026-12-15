import type { MaybeRefOrGetter } from 'vue';
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, toValue, watch } from 'vue';

type Schedule = (callback: () => void) => void;

// Runs `callback` when the browser is idle (or after a frame where
// requestIdleCallback is missing, e.g. Safari), so each step lands in its own
// short task instead of one long one.
const scheduleWhenIdle: Schedule = callback => (typeof requestIdleCallback === 'function'
  ? requestIdleCallback(() => callback(), { timeout: 200 })
  : setTimeout(callback, 16));

// How many items of a long list to render: `initial` right away, then `step`
// more each time the browser is idle, until the whole list is shown. Mounting
// a long list in slices keeps the first render (and the page's first paint)
// fast and the main thread responsive; the final DOM is the same.
export function useProgressiveCount(
  total: MaybeRefOrGetter<number>,
  { initial = 1, step = 1, schedule = scheduleWhenIdle }: { initial?: number; step?: number; schedule?: Schedule } = {},
) {
  const count = ref(initial);
  let active = true;
  let pending = false;

  function tick() {
    pending = false;
    if (!active || count.value >= toValue(total)) {
      return;
    }
    count.value += step;
    next();
  }

  function next() {
    if (active && !pending && count.value < toValue(total)) {
      pending = true;
      schedule(tick);
    }
  }

  if (getCurrentInstance()) {
    onMounted(next);
    onBeforeUnmount(() => {
      active = false;
    });
  }
  else {
    next();
  }

  // A list that grows later (e.g. a new favorite) is revealed the same way.
  watch(() => toValue(total), next);

  return computed(() => Math.min(count.value, toValue(total)));
}
