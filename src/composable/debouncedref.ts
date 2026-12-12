// Trailing-edge debounce. With `leading`, the first call of a burst also runs
// immediately, and the trailing call only fires if more calls followed it.
function debounce<T>(fn: (value: T) => void, delay: number, { leading = false }: { leading?: boolean } = {}) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: { value: T } | undefined;

  return (value: T) => {
    if (leading && timer === undefined) {
      fn(value);
    }
    else {
      pending = { value };
    }

    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      if (pending) {
        const { value: pendingValue } = pending;
        pending = undefined;
        fn(pendingValue);
      }
    }, delay);
  };
}

function useDebouncedRef<T>(initialValue: T, delay: number, immediate: boolean = false) {
  const state = ref(initialValue);
  const debouncedRef = customRef((track, trigger) => ({
    get() {
      track();
      return state.value;
    },
    set: debounce(
      (value: T) => {
        state.value = value;
        trigger();
      },
      delay,
      { leading: immediate },
    ),
  }));
  return debouncedRef;
}
export default useDebouncedRef;
