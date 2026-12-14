// Shared config for the OCR asset scripts (prepare-tesseract.mjs and
// sync-ocr-assets.mjs) so the language set and quality sources stay in lockstep,
// and so the sync script can tell whether a version is already fully published.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import process from 'node:process';

// The directory the assets are published under: tesseract/<this>/. It names
// both the tesseract.js version (worker.min.js) and the tesseract.js-core
// version it resolves (the WASM engine), because the published path is
// immutable and cached for a year: a core update with the same tesseract.js
// version must get a new path, or it would never reach the asset host or the
// browsers that cached the old files.
export function getAssetsVersion() {
  const requireHere = createRequire(import.meta.url);
  const tesseractPkg = requireHere.resolve('tesseract.js/package.json');
  const jsVersion = requireHere(tesseractPkg).version;
  const coreVersion = createRequire(tesseractPkg)('tesseract.js-core/package.json').version;
  return `${jsVersion}-core${coreVersion}`;
}

// The broad set uploaded to R2 / baked into the offline Docker image.
export const ALL_LANGUAGES = [
  'eng',
  'spa',
  'fra',
  'deu',
  'ita',
  'por',
  'nld',
  'pol',
  'ron',
  'ces',
  'hun',
  'swe',
  'dan',
  'fin',
  'nor',
  'tur',
  'ell',
  'rus',
  'ukr',
  'bul',
  'srp',
  'ara',
  'heb',
  'hin',
  'tha',
  'vie',
  'ind',
  'chi_sim',
  'chi_tra',
  'jpn',
  'kor',
  'osd',
];

// The OCR tool's quality toggle picks fast (tessdata_fast) or best
// (tessdata_best). Each is served under its own subdir of tesseract/<version>/.
//
// Pinned to commits, not @main: the files are published under an immutable,
// year-long cache, so what is fetched must not change under the same version.
// These are the commits main pointed to in December 2026; tessdata changes
// rarely. To update, pin the new commit and bump the published path.
export const QUALITY_SOURCES = {
  fast: { dir: 'tessdata', base: 'https://cdn.jsdelivr.net/gh/tesseract-ocr/tessdata_fast@87416418657359cb625c412a48b6e1d6d41c29bd' },
  best: { dir: 'tessdata-best', base: 'https://cdn.jsdelivr.net/gh/tesseract-ocr/tessdata_best@e12c65a915945e4c28e237a9b52bc4a8f39a0cec' },
};

// SHA-256 of every language file at the pinned commits above, keyed
// "<quality>/<lang>.traineddata". Pinning a commit fixes what should be fetched;
// these hashes check that the bytes the CDN served are those, so an altered
// file is never prepared or uploaded. Each hash was checked against the git
// blob of that file in the pinned commit. Update them together with a commit.
export const TRAINEDDATA_SHA256 = JSON.parse(readFileSync(new URL('./ocr-assets.sha256.json', import.meta.url), 'utf8'));

export function expectedSha256(quality, lang) {
  const hash = TRAINEDDATA_SHA256[`${quality}/${lang}.traineddata`];
  if (!hash) {
    throw new Error(`No SHA-256 for ${quality}/${lang}.traineddata in scripts/ocr-assets.sha256.json`);
  }
  return hash;
}

// Default to English only so `pnpm dev` is fast; OCR_ALL_LANGS=1 selects the
// full set (the sync workflow sets it).
export function getLanguages() {
  return process.env.OCR_ALL_LANGS ? ALL_LANGUAGES : ['eng'];
}

// fast always; add best with OCR_BEST=1 (the sync workflow sets it).
export function getQualities() {
  return process.env.OCR_BEST ? ['fast', 'best'] : ['fast'];
}
