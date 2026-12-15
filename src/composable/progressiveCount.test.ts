import { describe, expect, it, vi } from 'vitest';
import { createApp, h, nextTick, ref } from 'vue';
import { useProgressiveCount } from './progressiveCount';

// A schedule the test runs by hand, one slice at a time.
function manualSchedule() {
  const queue: Array<() => void> = [];
  return {
    schedule: (callback: () => void) => queue.push(callback),
    runNext: () => queue.shift()?.(),
    get pending() {
      return queue.length;
    },
  };
}

describe('useProgressiveCount', () => {
  it('starts at the initial count and grows one step per slice up to the total', () => {
    const slices = manualSchedule();
    const count = useProgressiveCount(10, { initial: 4, step: 3, schedule: slices.schedule });

    expect(count.value).toBe(4);
    slices.runNext();
    expect(count.value).toBe(7);
    slices.runNext();
    expect(count.value).toBe(10);
    expect(slices.pending).toBe(0);
  });

  it('never exceeds the total, even when it shrinks', () => {
    const slices = manualSchedule();
    const total = ref(3);
    const count = useProgressiveCount(total, { initial: 2, step: 5, schedule: slices.schedule });

    slices.runNext();
    expect(count.value).toBe(3);
    total.value = 1;
    expect(count.value).toBe(1);
  });

  it('resumes when the total grows', async () => {
    const slices = manualSchedule();
    const total = ref(2);
    const count = useProgressiveCount(total, { initial: 1, schedule: slices.schedule });

    slices.runNext();
    expect(count.value).toBe(2);
    expect(slices.pending).toBe(0);

    total.value = 4;
    await nextTick();
    expect(slices.pending).toBe(1);
    slices.runNext();
    slices.runNext();
    expect(count.value).toBe(4);
  });

  it('waits for mount and stops after unmount inside a component', () => {
    const slices = manualSchedule();
    let count!: ReturnType<typeof useProgressiveCount>;
    const app = createApp({
      setup() {
        count = useProgressiveCount(5, { schedule: slices.schedule });
        return () => h('div');
      },
    });

    app.mount(document.createElement('div'));
    expect(slices.pending).toBe(1);
    slices.runNext();
    expect(count.value).toBe(2);

    app.unmount();
    slices.runNext();
    expect(count.value).toBe(2);
    expect(slices.pending).toBe(0);
  });

  it('uses requestIdleCallback when the browser has it', () => {
    const idle = vi.fn((callback: () => void, _options?: { timeout: number }) => {
      callback();
      return 0;
    });
    vi.stubGlobal('requestIdleCallback', idle);
    try {
      const count = useProgressiveCount(3);
      expect(count.value).toBe(3);
      expect(idle).toHaveBeenCalledTimes(2);
      expect(idle.mock.calls[0][1]).toEqual({ timeout: 200 });
    }
    finally {
      vi.unstubAllGlobals();
    }
  });

  it('falls back to timers without requestIdleCallback', async () => {
    const count = useProgressiveCount(3);
    expect(count.value).toBe(1);
    await new Promise(resolve => setTimeout(resolve, 600));
    expect(count.value).toBe(3);
  });
});
