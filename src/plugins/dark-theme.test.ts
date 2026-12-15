import { describe, expect, it } from 'vitest';
import { darkTheme, loadDarkTheme } from './dark-theme';

describe('dark-theme', () => {
  it('starts unloaded, then loads naive-ui\'s dark theme once', async () => {
    expect(darkTheme.value).toBeNull();

    const first = loadDarkTheme();
    const second = loadDarkTheme();
    expect(second).toBe(first);

    const theme = await first;
    expect(theme.name).toBe('dark');
    expect(darkTheme.value).toBe(theme);
  });
});
