import { resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

// Bundles the MCP server (src/mcp) into one self-contained file. Kept apart from
// vite.config.ts: no Vue, no PWA, no browser polyfills.
//   vite build -c vite.mcp.config.ts                -> local stdio server (Node)
//   vite build -c vite.mcp.config.ts --mode worker  -> remote endpoint (Cloudflare Worker)
export default defineConfig(({ mode }) => {
  const isWorker = mode === 'worker';

  return {
    resolve: {
      alias: [
        { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
        // Workers forbid compiling WebAssembly from bytes at runtime, which is
        // how the default build of this hashing library loads. Its pure-JS
        // build has the same API.
        ...(isWorker ? [{ find: /^@awasm\/noble$/, replacement: '@awasm/noble/js.js' }] : []),
      ],
    },
    define: {
      'import.meta.env.PACKAGE_VERSION': JSON.stringify(process.env.npm_package_version),
    },
    ssr: {
    // Inline every dependency so the output runs without node_modules.
      noExternal: true,
      ...(isWorker ? { target: 'webworker' as const } : {}),
    },
    build: {
      ssr: resolve(__dirname, isWorker ? 'src/mcp/worker.ts' : 'src/mcp/main.ts'),
      outDir: 'dist-mcp',
      copyPublicDir: false,
      // The two builds share the directory; neither removes the other's file.
      emptyOutDir: false,
      minify: false,
      rollupOptions: {
        output: { entryFileNames: isWorker ? 'it-tools-mcp-worker.mjs' : 'it-tools-mcp.mjs', inlineDynamicImports: true },
      },
    },
  };
});
