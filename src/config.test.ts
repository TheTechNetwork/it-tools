import { describe, expect, it } from 'vitest';
import { buildConfig } from './config';

describe('config', () => {
  describe('buildConfig', () => {
    it('uses the defaults when no env variable is set', () => {
      expect(buildConfig({})).toEqual({
        app: { version: '0.0.0', lastCommitSha: '', baseUrl: '/', env: 'development' },
        showBanner: false,
        showSponsorBanner: false,
        visits: null,
      });
    });

    it('reads string values from the env', () => {
      const { app } = buildConfig({
        PACKAGE_VERSION: '2026.12.12-a8ee64c',
        VITE_VERCEL_GIT_COMMIT_SHA: 'abc1234def',
        BASE_URL: '/tools/',
        VITE_VERCEL_ENV: 'preview',
      });

      expect(app).toEqual({ version: '2026.12.12-a8ee64c', lastCommitSha: 'abc1234def', baseUrl: '/tools/', env: 'preview' });
    });

    it('parses boolean flags from their string form, as Vite provides them', () => {
      expect(buildConfig({ VITE_SHOW_BANNER: 'true' }).showBanner).toBe(true);
      expect(buildConfig({ VITE_SHOW_BANNER: '1' }).showBanner).toBe(true);
      expect(buildConfig({ VITE_SHOW_BANNER: 'TRUE' }).showBanner).toBe(true);
      expect(buildConfig({ VITE_SHOW_BANNER: 'false' }).showBanner).toBe(false);
      expect(buildConfig({ VITE_SHOW_BANNER: '0' }).showBanner).toBe(false);
      expect(buildConfig({ VITE_SHOW_SPONSOR_BANNER: true }).showSponsorBanner).toBe(true);
    });

    it('keeps the default for an empty flag', () => {
      expect(buildConfig({ VITE_SHOW_BANNER: '' }).showBanner).toBe(false);
    });

    it('rejects a flag that is not a boolean', () => {
      expect(() => buildConfig({ VITE_SHOW_BANNER: 'yes please' })).toThrow('VITE_SHOW_BANNER');
    });

    it('rejects an unknown app env', () => {
      expect(() => buildConfig({ VITE_VERCEL_ENV: 'staging' })).toThrow('VITE_VERCEL_ENV');
    });
  });
});
