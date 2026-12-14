import { createRequire } from 'node:module';
// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ALL_LANGUAGES, expectedSha256, getAssetsVersion, QUALITY_SOURCES, TRAINEDDATA_SHA256 } from './ocr-assets.config.mjs';

describe('ocr-assets config', () => {
  it('has a SHA-256 for every language and quality, and nothing else', () => {
    const expected = Object.keys(QUALITY_SOURCES).flatMap(quality => ALL_LANGUAGES.map(lang => `${quality}/${lang}.traineddata`));
    expect(Object.keys(TRAINEDDATA_SHA256).sort()).toEqual(expected.sort());
    for (const hash of Object.values(TRAINEDDATA_SHA256)) {
      expect(hash).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it('refuses a language file it has no hash for', () => {
    expect(expectedSha256('fast', 'eng')).toMatch(/^[0-9a-f]{64}$/);
    expect(() => expectedSha256('fast', 'xyz')).toThrow('No SHA-256 for fast/xyz.traineddata');
  });

  it('versions the asset path by tesseract.js and the core it resolves', () => {
    const require = createRequire(import.meta.url);
    const tesseractPkg = require.resolve('tesseract.js/package.json');
    const jsVersion = require(tesseractPkg).version;
    const coreVersion = createRequire(tesseractPkg)('tesseract.js-core/package.json').version;
    expect(getAssetsVersion()).toBe(`${jsVersion}-core${coreVersion}`);
  });
});
