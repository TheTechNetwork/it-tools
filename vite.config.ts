import type { Plugin } from 'vite';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

import VueI18n from '@intlify/unplugin-vue-i18n/vite';
import vue from '@vitejs/plugin-vue';
import Unocss from 'unocss/vite';
import AutoImport from 'unplugin-auto-import/vite';
import { FileSystemIconLoader } from 'unplugin-icons/loaders';
import IconsResolver from 'unplugin-icons/resolver';
import Icons from 'unplugin-icons/vite';
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';
import markdown from 'unplugin-vue-markdown/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { configDefaults } from 'vitest/config';
import { compileTemplate } from 'vue/compiler-sfc';
import { getAssetsVersion } from './scripts/ocr-assets.config.mjs';
import { renderLlmsFullTxt, renderLlmsTxt } from './src/ai/llms';
import { buildDirectory } from './src/ai/tool-directory';
import { allowVisitCounting, readVisitCounting } from './src/visits/visits';

const baseUrl = process.env.BASE_URL ?? '/';

// The OCR tool's self-hosted assets live under a path versioned by the
// tesseract.js and tesseract.js-core versions, so the engine can never drift
// from its WASM core (shared with the asset scripts).
const tesseractVersion = getAssetsVersion();

// The ascii-text-drawer tool loads figlet font definitions from the unpkg CDN at
// runtime. Pin the URL to the installed figlet version so the fetched fonts never
// drift from the bundled figlet engine (and so the CSP allowance stays exact).
// figlet's package.json is not exposed via its `exports` map, so resolve the
// package root from its entrypoint and read the version from there.
const figletVersion = (() => {
  let dir = dirname(createRequire(import.meta.url).resolve('figlet'));
  for (let depth = 0; depth < 6; depth++) {
    try {
      const pkg = JSON.parse(readFileSync(resolve(dir, 'package.json'), 'utf8'));
      if (pkg.name === 'figlet') {
        return pkg.version as string;
      }
    }
    catch {
      // keep walking up until a figlet package.json is found
    }
    dir = dirname(dir);
  }
  throw new Error('Could not resolve the installed figlet version');
})();

// /llms.txt and /llms-full.txt (https://llmstxt.org), built from the tools'
// source text (src/ai/tool-directory.ts). Emitted into the build and served by
// the dev server. VITE_SITE_URL makes the links absolute; by default they are
// relative (under BASE_URL), which is right on every host the site is deployed to.
function llmsTxt(): Plugin {
  const root = fileURLToPath(new URL('.', import.meta.url));
  const read = (file: string) => readFileSync(resolve(root, file), 'utf8');
  let countsVisits = false;

  function render() {
    const folders = readdirSync(resolve(root, 'src/tools'), { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
    const sourcesOf = (fileName: (folder: string) => string) => Object.fromEntries(
      folders
        .map(folder => `src/tools/${folder}/${fileName(folder)}`)
        .flatMap((file) => {
          try {
            return [[file, read(file)]];
          }
          catch {
            return [];
          }
        }),
    );

    const tools = buildDirectory({
      registrySource: read('src/tools/index.ts'),
      indexSources: sourcesOf(() => 'index.ts'),
      localeEn: read('locales/en.yml'),
      mcpSources: sourcesOf(folder => `${folder}.mcp.ts`),
    });
    const siteUrl = process.env.VITE_SITE_URL ?? baseUrl;
    return { 'llms.txt': renderLlmsTxt(tools, { siteUrl, countsVisits }), 'llms-full.txt': renderLlmsFullTxt(tools, { siteUrl, countsVisits }) };
  }

  return {
    name: 'it-tools:llms-txt',
    configResolved(config) {
      countsVisits = readVisitCounting(config.env) !== null;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const file = request.url?.split('?')[0].replace(/^\//, '');
        if (file !== 'llms.txt' && file !== 'llms-full.txt') {
          return next();
        }
        response.setHeader('Content-Type', 'text/plain; charset=utf-8');
        response.end(render()[file]);
      });
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(render())) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}

// Where visits are counted (src/visits/visits.ts), the built _headers file must
// allow the request. A build without the two variables keeps it as it is.
function visitCounting(): Plugin {
  let headersFile: string | undefined;

  return {
    name: 'it-tools:visit-counting',
    apply: 'build',
    configResolved(config) {
      if (readVisitCounting(config.env)) {
        headersFile = resolve(config.root, config.build.outDir, '_headers');
      }
    },
    writeBundle() {
      if (headersFile) {
        writeFileSync(headersFile, allowVisitCounting(readFileSync(headersFile, 'utf8')));
      }
    },
  };
}

// `import Icon from './icon.svg?component'` gives a Vue component that renders
// the SVG inline (so it can use currentColor). The SVG files are kept already
// optimized; this only compiles them. Replaces vite-svg-loader, whose svgo
// dependency tree carried advisories and did nothing the files now don't need.
function svgComponent(): Plugin {
  return {
    name: 'it-tools:svg-component',
    enforce: 'pre',
    load(id) {
      const [path, query] = id.split('?', 2);
      if (!path.endsWith('.svg') || query !== 'component') {
        return;
      }
      // compileTemplate would drop a <style> element; keep it as a component.
      const source = readFileSync(path, 'utf8').replace(/<style/g, '<component is="style"').replace(/<\/style/g, '</component');
      const { code, errors } = compileTemplate({ id: JSON.stringify(id), source, filename: path, transformAssetUrls: false });
      if (errors.length > 0) {
        throw new Error(`Cannot compile ${path}: ${errors.map(String).join('; ')}`);
      }
      return `${code}\nexport default { render }`;
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    llmsTxt(),
    visitCounting(),
    VueI18n({
      runtimeOnly: true,
      jitCompilation: true,
      compositionOnly: true,
      fullInstall: true,
      strictMessage: false,
      include: [
        resolve(__dirname, 'locales/**'),
      ],
    }),
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        '@vueuse/core',
        'vue-i18n',
        {
          'naive-ui': ['useDialog', 'useMessage', 'useNotification', 'useLoadingBar'],
        },
      ],
      vueTemplate: true,
      eslintrc: {
        enabled: true,
      },
      viteOptimizeDeps: false,
    }),
    Icons({
      compiler: 'vue3',
      // The three `mdi` icons this app uses, kept as files instead of as a
      // dependency. @iconify-json/mdi is 7638 icons and has had no release since
      // January 2025 — not because Iconify stopped publishing (it ships daily)
      // but because the Material Design Icons set itself stopped changing. The
      // collection name stays `mdi`, so every `<icon-mdi:…>` in the templates is
      // untouched, and the files are the exact `body` Iconify had for them.
      // The same goes for the ten Material icons some tools use: the files
      // are the exact paths @vicons/material rendered (a 93 MB package).
      customCollections: {
        mdi: FileSystemIconLoader(resolve(__dirname, 'src/assets/icons/mdi')),
        material: FileSystemIconLoader(resolve(__dirname, 'src/assets/icons/material')),
      },
    }),
    vue({
      include: [/\.vue$/, /\.md$/],
    }),
    markdown(),
    svgComponent(),
    VitePWA({
      // 'prompt' lets a new service worker wait until the user chooses to
      // reload (surfaced by <PwaReloadPrompt />), instead of silently
      // auto-reloading - so an in-progress tool session is never interrupted.
      registerType: 'prompt',
      strategies: 'generateSW',
      workbox: {
        maximumFileSizeToCacheInBytes: 8388608, // 8 MB
        // The first-party asset host serves version-pinned, immutable assets
        // (OCR Tesseract engine/traineddata under /tesseract/, figlet fonts
        // under /figlet/). CacheFirst lets them work offline after first use and
        // avoids re-downloading them on every visit. They are not precached
        // (they are large and only some tools need them); this caches on demand.
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/assets\.thetech\.network\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'thetech-first-party-assets',
              expiration: {
                maxEntries: 400,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      manifest: {
        id: baseUrl,
        name: 'IT Tools',
        short_name: 'IT Tools',
        description: 'Aggregated set of useful tools for developers.',
        display: 'standalone',
        lang: 'en',
        dir: 'ltr',
        categories: ['utilities', 'productivity', 'developer'],
        start_url: baseUrl,
        orientation: 'any',
        theme_color: '#18a058',
        background_color: '#f1f5f9',
        icons: [
          {
            src: '/favicon-16x16.png',
            type: 'image/png',
            sizes: '16x16',
          },
          {
            src: '/favicon-32x32.png',
            type: 'image/png',
            sizes: '32x32',
          },
          {
            src: '/apple-touch-icon.png',
            sizes: '180x180',
            type: 'image/png',
          },
          {
            src: '/android-chrome-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/android-chrome-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
    Components({
      dirs: ['src/'],
      extensions: ['vue', 'md'],
      include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
      resolvers: [NaiveUiResolver(), IconsResolver({ prefix: 'icon' })],
      dtsTsx: false,
    }),
    Unocss(),
  ],
  base: baseUrl,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Browser deps (bcryptjs, node-forge) use the Web Crypto API and only
      // need a stand-in for Node's `crypto`; the empty stub keeps the
      // browserify crypto chain (and its vulnerable `elliptic`) out of the bundle.
      'crypto': fileURLToPath(new URL('./src/polyfills/empty-crypto.ts', import.meta.url)),
      'stream': '@unabandoned/stream-browserify',
      'buffer': '@unabandoned/buffer',
      'events': '@unabandoned/events',
      'path': '@unabandoned/path-browserify',
      'vm': 'vm-browserify',
    },
  },
  define: {
    'import.meta.env.PACKAGE_VERSION': JSON.stringify(process.env.npm_package_version),
    'import.meta.env.TESSERACT_VERSION': JSON.stringify(tesseractVersion),
    'import.meta.env.FIGLET_VERSION': JSON.stringify(figletVersion),
  },
  optimizeDeps: {
    rolldownOptions: {
      transform: {
        define: {
          global: 'globalThis',
        },
      },
    },
  },
  test: {
    exclude: [...configDefaults.exclude, '**/*.e2e.spec.ts'],
    setupFiles: ['./vitest.setup.ts'],
    server: {
      deps: {
        // iarna-toml-esm ships ESM files in a CommonJS package, Node cannot
        // load it directly so it must be processed by vite.
        inline: ['iarna-toml-esm'],
      },
    },
    coverage: {
      provider: 'v8',
      // 'cobertura' feeds GitHub's Code Quality coverage (ci.yml uploads it).
      reporter: ['text', 'html', 'lcov', 'json-summary', 'cobertura'],
      // Unit coverage tracks the logic layer (services, composables, utils).
      // Vue SFCs are exercised by the Playwright e2e suite rather than unit
      // tests, so including them would drown this metric in ~0%-covered UI and
      // make it meaningless. They stay out here.
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        'src/**/*.e2e.spec.ts',
        'src/**/*.types.ts',
        'src/**/*.d.ts',
        // App wiring, not meaningfully unit-testable
        'src/main.ts',
        'src/router.ts',
        'src/config.ts',
        'src/themes.ts',
        'src/plugins/**',
        // Process entry point of the stdio MCP server (wires stdin/stdout);
        // exercised by the mcp:smoke script against the built bundle.
        'src/mcp/main.ts',
        // Tool definitions (defineTool metadata) and barrel/registry index
        // files: declarations with no branches or logic to unit-test.
        'src/**/index.ts',
        // Browser-only Node global shims (global/process); the guarded branches
        // never execute under Node/jsdom where those globals already exist.
        'src/polyfills/**',
        // Browser-only Monaco glue (web-worker wiring + syntax-highlighting
        // grammar registration / the language dropdown list); not meaningfully
        // unit-testable, exercised by the text-diff e2e.
        'src/ui/c-diff-editor/monaco-environment.ts',
        'src/ui/c-diff-editor/languages.ts',
        // Browser/canvas-only PDF rendering (pdf.js), exercised by e2e
        'src/tools/ocr-image-to-text/ocr-image-to-text.pdf.ts',
        // Trivial browser Map-method shim for pdf.js (branch depends on the
        // runtime), loaded by the pdf module and exercised by e2e
        'src/tools/ocr-image-to-text/map-upsert.polyfill.ts',
      ],
      // No-regression floor for the logic layer. Fails CI if coverage drops
      // below these values. autoUpdate ratchets them upward automatically: when
      // a local `pnpm coverage` run measures higher coverage, Vitest rewrites
      // these numbers to the new level (it never lowers them), so improvements
      // get locked in as the new floor. Commit the bumped values.
      thresholds: {
        autoUpdate: true,
        lines: 98.94,
        statements: 98.92,
        functions: 99.47,
        branches: 98.29,
      },
    },
  },
  build: {
    target: 'esnext',
    // The heaviest tools (Monaco, OCR/tesseract, mathjs) are each isolated into
    // their own lazily-loaded chunk, so large-chunk warnings for them are
    // expected and not actionable. Raise the limit above their known size to
    // keep the build output free of noise.
    chunkSizeWarningLimit: 900,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        // Split the large, eager framework vendors into their own stable chunks
        // so they stay cached across app releases (they change far less often
        // than tool code). Only naive-ui and the Vue runtime are grouped - both
        // load on every page. Heavy tool-only libraries (Monaco, tesseract.js,
        // mathjs, pdfjs, figlet, ...) are intentionally NOT grouped here so they
        // remain in their own lazily-loaded per-tool chunks.
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return undefined;
          }
          // naive-ui's shared internals and helper libraries, used on every
          // page. Its components are left out: each goes with the pages that
          // use it, so tool-only ones (data table, date picker with date-fns,
          // color picker, upload...) no longer load on startup.
          if (/\/naive-ui\/es\/(?:_internal|_utils|_mixins|_styles|styles|config-provider)\//.test(id)
            || id.includes('/css-render/') || id.includes('/@css-render/')
            || id.includes('/vooks/') || id.includes('/vdirs/') || id.includes('/seemly/')
            || id.includes('/treemate/') || id.includes('/evtd/') || id.includes('/vueuc/')) {
            return 'vendor-naive-ui';
          }
          if (id.includes('/vue/') || id.includes('/@vue/') || id.includes('/vue-router/')
            || id.includes('/pinia/') || id.includes('/@vueuse/') || id.includes('/vue-i18n/')
            || id.includes('/@intlify/')) {
            return 'vendor-vue';
          }
          return undefined;
        },
      },
    },
  },
});
