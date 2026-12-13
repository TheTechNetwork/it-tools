import { resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

// Bundles the local MCP server (src/mcp) into one self-contained file. Kept apart
// from vite.config.ts: no Vue, no PWA, no browser polyfills.
export default defineConfig({
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  define: {
    'import.meta.env.PACKAGE_VERSION': JSON.stringify(process.env.npm_package_version),
  },
  ssr: {
    // Inline every dependency so the output runs without node_modules.
    noExternal: true,
  },
  build: {
    ssr: resolve(__dirname, 'src/mcp/main.ts'),
    outDir: 'dist-mcp',
    copyPublicDir: false,
    minify: false,
    rollupOptions: {
      output: { entryFileNames: 'it-tools-mcp.mjs', inlineDynamicImports: true },
    },
  },
});
