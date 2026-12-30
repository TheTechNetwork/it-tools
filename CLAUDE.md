# IT-Tools - AI Assistant Documentation

This document provides comprehensive guidance for AI assistants working with the IT-Tools codebase. It covers project structure, development workflows, conventions, and best practices.

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Development Workflows](#development-workflows)
- [Creating New Tools](#creating-new-tools)
- [Component System](#component-system)
- [Testing Strategy](#testing-strategy)
- [Code Conventions](#code-conventions)
- [Internationalization](#internationalization)
- [Build and Deployment](#build-and-deployment)
- [CI/CD Pipeline](#cicd-pipeline)
- [Common Patterns](#common-patterns)
- [Important Notes](#important-notes)

---

## Project Overview

**IT-Tools** is a collection of handy online tools for developers with great UX. It's a Vue 3-based web application that provides 80+ developer tools including converters, generators, encoders, and utilities.

- **Primary Language**: TypeScript
- **Framework**: Vue 3 (Composition API)
- **Package Manager**: pnpm (v11)
- **Node Version**: >= 22.18.0 (dev/CI use the version pinned in `.nvmrc`)
- **License**: GNU GPLv3

---

## Tech Stack

### Core Technologies

- **Vue 3**: Framework using Composition API with `<script setup>` syntax
- **TypeScript**: Type-safe development
- **Vite**: Build tool and dev server
- **Vue Router**: Client-side routing
- **Pinia**: State management
- **Naive UI**: Primary UI component library
- **UnoCSS**: Utility-first CSS framework

### Key Libraries

- **VueUse**: Composition utilities (v14.0.0)
- **vue-i18n**: Internationalization (v11.0.0)
- **Monaco Editor**: Code editing (v0.55.0)
- **Math.js**: Mathematical operations
- **date-fns**: Date manipulation
- **Lodash**: Utility functions

### Testing

- **Vitest**: Unit testing (v0.34.6)
- **Playwright**: E2E testing (v1.57.0)
- **@vue/test-utils**: Vue component testing

### Development Tools

- **@antfu/eslint-config**: ESLint configuration
- **vue-tsc**: TypeScript type checking for Vue
- **Vite PWA**: Progressive Web App support

---

## Project Structure

```
it-tools/
├── src/
│   ├── tools/              # All tool implementations (88+ tools)
│   │   ├── base64-string-converter/
│   │   │   ├── index.ts              # Tool definition and metadata
│   │   │   ├── base64-string-converter.vue  # UI component
│   │   │   ├── base64-string-converter.service.ts  # Business logic
│   │   │   ├── base64-string-converter.service.test.ts  # Unit tests
│   │   │   └── base64-string-converter.e2e.spec.ts  # E2E tests
│   │   └── index.ts        # Tool registry and categories
│   ├── ui/                 # Reusable UI components (c-* prefix)
│   │   ├── c-card/
│   │   ├── c-button/
│   │   ├── c-input-text/
│   │   └── ...
│   ├── composable/         # Vue composables
│   │   ├── copy.ts         # Clipboard operations
│   │   ├── validation.ts   # Input validation
│   │   ├── downloadBase64.ts
│   │   └── ...
│   ├── utils/              # Utility functions
│   │   ├── base64.ts
│   │   └── ...
│   ├── components/         # General components
│   ├── layouts/            # Layout components
│   ├── pages/              # Page components
│   ├── stores/             # Pinia stores
│   ├── plugins/            # Vue plugins
│   ├── modules/            # Feature modules
│   ├── mcp/                # Local MCP server (see docs/mcp.md)
│   ├── ai/                 # llms.txt, structured data, WebMCP (see docs/mcp.md)
│   ├── assets/             # Static assets
│   ├── App.vue             # Root component
│   ├── main.ts             # Application entry point
│   ├── router.ts           # Route definitions
│   └── config.ts           # App configuration
├── locales/                # i18n translations (9 languages)
│   ├── en.yml
│   ├── fr.yml
│   └── ...
├── scripts/                # Build and utility scripts
│   ├── create-tool.mjs     # Tool scaffolding script
│   └── release.mjs         # Release automation
├── _templates/             # Hygen templates
├── public/                 # Static public assets
├── .github/
│   └── workflows/          # GitHub Actions CI/CD
├── package.json
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
├── playwright.config.ts    # Playwright configuration
├── eslint.config.mjs       # ESLint configuration
└── README.md
```

### Directory Purpose

- **`src/tools/`**: Each tool is self-contained in its own directory
- **`src/ui/`**: Shared UI components prefixed with `c-` (e.g., `c-card`, `c-button`)
- **`src/composable/`**: Reusable composition functions following Vue 3 patterns
- **`src/utils/`**: Pure utility functions for data transformation and validation
- **`locales/`**: YAML files for internationalization

---

## Development Workflows

### Initial Setup

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Open http://localhost:5173
```

### Common Commands

```bash
# Development
pnpm dev                    # Start dev server (localhost:5173)

# Building
pnpm build                  # Type check + production build
pnpm preview                # Preview production build (localhost:5050)

# Testing
pnpm test                   # Run unit tests (Vitest)
pnpm test:e2e               # Run E2E tests (Playwright)
pnpm test:e2e:dev           # Run E2E against dev server
pnpm coverage               # Generate test coverage report

# Code Quality
pnpm lint                   # Run ESLint
pnpm typecheck              # Run TypeScript type checking

# Tool Creation
pnpm script:create:tool <tool-name>    # Scaffold new tool
pnpm script:create:ui                  # Create UI component (Hygen)

# Release
pnpm release                # Create new release
```

### Development Server

- **Dev**: `http://localhost:5173`
- **Preview**: `http://localhost:5050`
- **Hot Module Replacement**: Enabled
- **Auto-imports**: Vue APIs, VueUse, Vue Router, Vue i18n

---

## Creating New Tools

### Automated Tool Creation

Use the built-in scaffolding script:

```bash
pnpm script:create:tool my-awesome-tool
```

This creates:

```
src/tools/my-awesome-tool/
├── index.ts                       # Tool definition
├── my-awesome-tool.vue            # UI component
├── my-awesome-tool.service.ts     # Business logic
├── my-awesome-tool.service.test.ts # Unit tests
└── my-awesome-tool.e2e.spec.ts    # E2E tests
```

And automatically adds the import to `src/tools/index.ts`.

### Tool Definition Structure

**`index.ts`** - Tool metadata and registration:

```typescript
import { IconArrowsShuffle } from '@tabler/icons-vue';
import { defineTool } from '../tool';

export const tool = defineTool({
  name: 'Tool Name',                    // Display name
  path: '/tool-path',                   // URL path
  description: 'Tool description',      // SEO description
  keywords: ['keyword1', 'keyword2'],   // Search keywords
  component: () => import('./tool.vue'), // Lazy-loaded component
  icon: IconArrowsShuffle,              // Icon component
  createdAt: new Date('2024-01-15'),   // Creation date (for "new" badge)
  redirectFrom: ['/old-path'],          // Optional: redirect old URLs
});
```

### Tool Implementation Pattern

**`tool.vue`** - Component structure:

```vue
<script setup lang="ts">
import { useCopy } from '@/composable/copy';

// State
const input = ref('');
const output = computed(() => transformInput(input.value));

// Composables
const { copy } = useCopy({
  source: output,
  text: 'Copied to clipboard'
});

// Business logic imported from service
import { transformInput } from './tool.service';
</script>

<template>
  <c-card title="Section Title">
    <c-input-text
      v-model:value="input"
      label="Input"
      placeholder="Enter text..."
      multiline
      rows="5"
    />

    <c-input-text
      :value="output"
      label="Output"
      readonly
      multiline
      rows="5"
    />

    <c-button @click="copy()">
      Copy Result
    </c-button>
  </c-card>
</template>
```

**`tool.service.ts`** - Pure business logic:

```typescript
// Export inline on the declaration (not a separate `export { … }` block at the
// top of the file — that references the declaration before it appears, which
// CodeQL flags as js/use-before-declaration).
export function transformInput(input: string): string {
  // Pure function - no Vue dependencies
  // Easy to test
  return input.toUpperCase();
}
```

**`tool.service.test.ts`** - Unit tests:

```typescript
import { describe, expect, it } from 'vitest';
import { transformInput } from './tool.service';

describe('tool-name', () => {
  it('transforms input correctly', () => {
    expect(transformInput('hello')).toBe('HELLO');
  });
});
```

**`tool.e2e.spec.ts`** - E2E tests:

```typescript
import { expect, test } from '@playwright/test';

test.describe('Tool - Tool Name', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tool-path');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Tool Name - IT Tools');
  });

  test('Performs transformation', async ({ page }) => {
    // Test user interactions
  });
});
```

### Registering the Tool

Add to **`src/tools/index.ts`**:

```typescript
import { tool as myAwesomeTool } from './my-awesome-tool';

export const toolsByCategory: ToolCategory[] = [
  {
    name: 'Converter',  // Choose appropriate category
    components: [
      // ... other tools
      myAwesomeTool,
    ],
  },
  // ...
];
```

**Available Categories**:
- Crypto
- Converter
- Web
- Images And Videos
- Development
- Network
- Math
- Measurement
- Text
- Data

---

## Component System

### Custom Components (c-* prefix)

IT-Tools uses custom components prefixed with `c-` for consistency:

#### Common Components

- **`<c-card>`**: Container with optional title
  ```vue
  <c-card title="Section Title">
    <!-- content -->
  </c-card>
  ```

- **`<c-input-text>`**: Text input with validation
  ```vue
  <c-input-text
    v-model:value="text"
    label="Label"
    placeholder="Placeholder"
    multiline
    rows="5"
    readonly
    :validation-rules="rules"
  />
  ```

- **`<c-button>`**: Styled button
  ```vue
  <c-button @click="handleClick">
    Button Text
  </c-button>
  ```

- **`<c-select>`**: Dropdown selection
  ```vue
  <c-select
    v-model:value="selected"
    :options="options"
    label="Choose option"
  />
  ```

- **`<c-text-copyable>`**: Text with copy button
  ```vue
  <c-text-copyable :value="text" />
  ```

### Naive UI Components

Naive UI components are auto-imported with `n-` prefix:

- `<n-form-item>`, `<n-switch>`, `<n-checkbox>`, `<n-radio>`, etc.
- Use for complex form controls not covered by custom components

### UnoCSS Utilities

Utility classes are available for styling:

```vue
<template>
  <div flex justify-center mb-5>
    <c-button>Centered Button</c-button>
  </div>
</template>
```

Common utilities: `flex`, `grid`, `m-*`, `p-*`, `text-*`, `bg-*`

---

## Testing Strategy

### Unit Tests (Vitest)

- **Location**: `*.service.test.ts` files
- **Purpose**: Test pure business logic functions
- **Run**: `pnpm test`

```typescript
import { describe, expect, it } from 'vitest';

describe('functionName', () => {
  it('should handle valid input', () => {
    expect(functionName('input')).toBe('output');
  });

  it('should throw on invalid input', () => {
    expect(() => functionName('')).toThrow();
  });
});
```

### E2E Tests (Playwright)

- **Location**: `*.e2e.spec.ts` files
- **Purpose**: Test user interactions and UI
- **Run**: `pnpm test:e2e`
- **Browsers**: Chromium, Firefox, WebKit

```typescript
import { expect, test } from '@playwright/test';

test.describe('Tool - Tool Name', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tool-path');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Tool Name - IT Tools');
  });
});
```

### Testing Best Practices

1. **Separation**: Keep business logic in `.service.ts` files for easy unit testing
2. **Coverage**: Unit coverage tracks the logic layer only (`src/**/*.ts` -
   services, composables, utils); `.vue` files are excluded and covered by e2e.
   A no-regression threshold in `vite.config.ts` fails CI on a drop and
   auto-ratchets upward, so new/edited services should ship with tests
3. **E2E Focus**: Test critical user flows and edge cases
4. **Test IDs**: Use `data-test-id` attribute for stable selectors
5. **Locale**: Tests run with `locale: 'en-GB'` and `timezoneId: 'Europe/Paris'`

---

## Code Conventions

### TypeScript

- **Strict mode**: Enabled
- **No implicit any**: Required
- **Type everything**: Functions, props, events, refs
- **Prefer types over interfaces**: For consistency with Vue 3

### Vue Composition API

- **`<script setup lang="ts">`**: Always use setup syntax
- **Reactive state**: Use `ref()` and `reactive()`
- **Computed values**: Use `computed()`
- **Props destructuring**: Use `toRefs()` for reactivity

```typescript
const props = defineProps<{
  value: string;
  count?: number;
}>();

const { value, count } = toRefs(props);
```

### ESLint Rules

Key rules from `eslint.config.mjs`:

- **Semicolons**: Required
- **Curly braces**: Required for all control structures
- **No unused vars**: Error
- **Empty component blocks**: Not allowed
- **Custom restriction**: Don't use `useClipboard` from VueUse, use `useCopy` from `@/composable/copy.ts`

```typescript
// ❌ Wrong
import { useClipboard } from '@vueuse/core';

// ✅ Correct
import { useCopy } from '@/composable/copy';
```

### File Naming

- **Components**: `kebab-case.vue` (e.g., `base64-string-converter.vue`)
- **Services**: `kebab-case.service.ts`
- **Tests**: `kebab-case.test.ts` or `kebab-case.e2e.spec.ts`
- **Types**: `kebab-case.types.ts`
- **Utils**: `kebab-case.ts`

### Code Organization

1. **Imports**: Group by external, then internal
2. **Props/Emits**: Define at top of `<script setup>`
3. **Composables**: After props
4. **State**: After composables
5. **Computed**: After state
6. **Methods**: After computed
7. **Lifecycle hooks**: Last

### Styling

- **Scoped styles**: Always use `<style lang="less" scoped>`
- **Theme variables**: Use `v-bind()` for dynamic theming
- **UnoCSS first**: Use utility classes when possible
- **Custom styles**: Only when necessary

```vue
<script setup lang="ts">
import { useTheme } from './component.theme';
const theme = useTheme();
</script>

<style lang="less" scoped>
.component {
  background-color: v-bind('theme.backgroundColor');
}
</style>
```

---

## Internationalization

### Structure

- **Locale files**: `locales/{lang}.yml`
- **Supported languages**: English (en), French (fr), German (de), Spanish (es), Portuguese (pt), Norwegian (no), Ukrainian (uk), Vietnamese (vi), Chinese (zh)
- **Default**: English (en)

### Using i18n in Components

```typescript
import { translate } from '@/plugins/i18n.plugin';

// In tool definition
export const tool = defineTool({
  name: translate('tools.tool-name.title'),
  description: translate('tools.tool-name.description'),
});
```

```vue
<template>
  <c-card :title="$t('tools.tool-name.sections.input')">
    {{ $t('tools.tool-name.placeholder') }}
  </c-card>
</template>
```

### i18n File Structure

```yaml
# locales/en.yml
tools:
  base64-string-converter:
    title: Base64 String Converter
    description: Encode and decode Base64 strings
    sections:
      input: String to base64
      output: Base64 to string
```

### i18n Best Practices

1. **Always provide English**: Primary language for fallback
2. **Nested keys**: Use tool name as namespace
3. **Descriptive keys**: Use semantic names, not generic ones
4. **VSCode extension**: Use "i18n Ally" for easier management

---

## Build and Deployment

### Build Configuration

**Vite Plugins**:
- `@vitejs/plugin-vue`: Vue 3 SFC support
- `unplugin-auto-import`: Auto-import Vue APIs
- `unplugin-vue-components`: Auto-import components
- `unplugin-icons`: Icon components
- `vite-plugin-pwa`: PWA manifest and service worker
- `vite-plugin-vue-markdown`: Markdown support
- `svgComponent` (in-repo, `vite.config.ts`): `*.svg?component` as Vue components
- `unocss/vite`: Utility CSS

### Auto-imports

The following are auto-imported:

**Vue APIs**: `ref`, `computed`, `watch`, `onMounted`, etc.
**Vue Router**: `useRouter`, `useRoute`
**VueUse**: All composables
**Vue i18n**: `useI18n`, `useLocale`
**Naive UI**: `useDialog`, `useMessage`, `useNotification`, `useLoadingBar`

No need to import these explicitly!

### Path Aliases

```typescript
// @ maps to src/
import { useCopy } from '@/composable/copy';
import MyComponent from '@/components/MyComponent.vue';
```

### Browser Polyfills

Node.js modules are polyfilled for browser:

- `crypto` → `crypto-browserify`
- `stream` → `@unabandoned/stream-browserify`
- `buffer` → `@unabandoned/buffer`
- `events` → `@unabandoned/events`
- `path` → `@unabandoned/path-browserify`
- `vm` → `vm-browserify`

### Build Commands

```bash
# Development build (with HMR)
pnpm dev

# Production build
pnpm build
# Outputs to: dist/

# Preview production build
pnpm preview
```

### Build Optimization

- **Code splitting**: Automatic with Vite
- **Tree shaking**: Enabled
- **Minification**: Terser for JS, cssnano for CSS
- **Asset optimization**: Images, fonts, etc.
- **PWA**: Service worker with workbox
- **Max old space size**: 4096MB for large builds

---

## CI/CD Pipeline

### GitHub Actions Workflows

Located in `.github/workflows/`:

#### 1. **ci.yml** - Continuous Integration

Runs on: PR and push to main (except markdown files), plus manual dispatch

The primary Node version comes from `.nvmrc` (via `setup-node`'s
`node-version-file`); it is the single source of truth. All `pnpm install`
steps use `--frozen-lockfile`.

A **changes** job classifies each PR (via `git diff` against the base) into
three independent flags that gate the heavy jobs, so they run only when their
inputs change (everything runs on pushes to main and manual dispatch):
- `app` — app code/tests, `locales/`, `public/`, `scripts/`, deps, build/test
  config (`vite`/`vitest`/`playwright`/`tsconfig`/`eslint`), or `ci.yml` itself
  → gates **checks**, **build** and **e2e**;
- `toolchain` — dependencies + build/test tooling (not workflow files) → gates
  **node-compat**;
- `docker` — `Dockerfile`, `docker/`, `.dockerignore`, `ci.yml`, **and
  dependencies/lockfile/pnpm config** (the image's builder stage runs `pnpm i
  --frozen-lockfile && pnpm build`, so a dep bump changes the image) → gates
  **docker-image** and **podman-image**.

So a docker-only or workflow-only PR skips the whole app-test path (checks +
build + e2e); an ordinary tool-code PR skips node-compat and docker-image; and a
**dependency PR (e.g. Renovate) runs the entire pipeline** — checks, build, e2e,
node-compat, docker-image, dependency-review, plus the full visual-regression
suite (see below) — so a green Renovate PR really means green.

Jobs:
1. **checks**: Lint (ESLint with caching, over `src`, `scripts` and the root
   config files), type check (vue-tsc), unit tests with coverage (Vitest +
   @vitest/coverage-v8), then a build + smoke test of the local MCP server
   (`pnpm mcp:build && pnpm mcp:smoke`) and a type check of the Cloudflare
   Worker (`pnpm cf:typecheck`). Coverage is scoped to the logic layer (`.vue` files
   are excluded - they are covered by e2e) and enforced by a no-regression
   threshold that auto-ratchets upward. Coverage is added to the job summary
   and uploaded as an artifact. Runs once on the primary Node version, on PRs
   with `app` changes (always on push/dispatch).
2. **build**: Production build, uploads `dist/` as an artifact. Gated like
   **checks** (`app`), which via `needs: build` also gates the e2e jobs.
3. **e2e**: Functional Playwright tests reusing the `dist/` artifact from
   **build** (2 shards). PRs run Chromium only; pushes to main run
   Chromium + Firefox + WebKit. The visual-regression spec is excluded here and
   owned by the **visual-regression-goldens** workflow (see below).
4. **node-compat**: Build + unit tests across the other supported Node versions
   (22/25/26; the primary version from `.nvmrc` is already covered above).
   Gates PRs to ones touching dependencies or build tooling (the `changes`
   job's `toolchain` flag); always runs on pushes to main and manual dispatch.
   Ordinary tool-code PRs skip it.
5. **docker-image**: Builds each production image variant (standard nginx,
   rootless nginx-unprivileged, distroless static-web-server; multi-target
   `Dockerfile`) and verifies them in a matrix: the container serves, nginx
   variants reach a healthy HEALTHCHECK, and all three serve the same contract
   (security headers, gzip, asset caching, SPA fallback). Also scans each image
   with Trivy: the full result (incl. unfixed) is uploaded to **GitHub code
   scanning** (Security tab, one `category` per variant) via SARIF, and a
   blocking gate **fails the job on a fixable HIGH/CRITICAL** (`ignore-unfixed`
   keeps un-actionable base-image CVEs from blocking). Needs
   `security-events: write`. Gated to Docker changes (`Dockerfile`, `docker/`,
   `.dockerignore`) via the `changes` job; always runs on pushes to main.
5b. **podman-image**: Builds the **rootless** variant from the same
   `Dockerfile` with rootless Podman (`podman build --format docker`; Buildah,
   not BuildKit) and runs it the way the README's Podman section documents
   (read-only root, `--tmpfs /etc/nginx/conf.d:mode=1777`), then asserts the
   HEALTHCHECK survived the build and passes, plus the security headers and SPA
   fallback. Keeps the Dockerfile Podman-compatible - there is deliberately no
   separate `Containerfile` (Podman reads `Dockerfile`). Same `docker` gating as
   docker-image. Note: with a read-only root the nginx variants need a writable
   `/etc/nginx/conf.d` (nginx renders its config there at startup; without it
   nginx falls back to its stock config - no headers, no SPA fallback), and
   Podman ignores `HEALTHCHECK` in the published images (OCI manifests), so the
   README passes `--health-cmd` explicitly.
   Two Dockerfile rules this job enforces: `FROM` lines use **fully qualified**
   image names (`docker.io/library/node:...`, not `node:...`) - Podman has no
   default registry for short names on Ubuntu and refuses to build; and the
   shared `build-stage` is `FROM --platform=$BUILDPLATFORM` - its output is
   arch-independent static files, so multi-arch release/nightly builds compile
   the app once natively instead of under QEMU for arm64 (which used to exceed
   the 30-minute job timeout).
   The nginx variants also need an **IPv6 listener**: rootless Podman 5
   (pasta networking, e.g. Ubuntu 26.04 / Fedora) forwards a host connection
   to `localhost` - tried as `::1` first - into the container over IPv6, so an
   IPv4-only nginx resets it. nginx's stock `10-listen-on-ipv6` script skips our
   templated config, so `docker/25-listen-on-ipv6.sh` (run after envsubst) adds
   `listen [::]:<port>` when the container has IPv6.
6. **dependency-review**: On PRs, `actions/dependency-review-action` fails the
   build when a PR introduces a dependency with a known HIGH/CRITICAL
   vulnerability (comments a summary on failure). Complements Renovate, which
   keeps existing deps current.

**Caches**:
- Vite build cache
- ESLint cache
- Vitest cache
- TypeScript build info
- Playwright browsers (per browser project, keyed by the runner's OS release
  from `/etc/os-release` - never a hard-coded Ubuntu version, or a runner-image
  bump restores browser builds linked against the old release's libraries)
- Docker layer cache (`type=gha`) for the docker-image job. The nginx stages'
  `apk upgrade` layer is deliberately **not** reused across runs: every image
  build (ci, releases, nightly) passes a per-run `APK_UPGRADE_CACHE_BUST`
  build-arg, because with a pinned base digest that layer would otherwise be a
  permanent cache hit and the image would keep OS packages Alpine has since
  patched (the Trivy gate then fails on fixable CVEs a rebuild should fix).
  The same layer also re-adds every installed `nginx*` package unpinned from
  nginx.org's apk repo (`-X`): nginx is installed from there (not Alpine) at
  an exact pinned version, which `apk upgrade` never moves - so an nginx
  security release is picked up even before the upstream base images rebuild

#### 2. **actionlint.yml** - Workflow Linting

Lints the workflow files (syntax, expressions, shellcheck on `run:` steps) when
any `.github/workflows/**` file changes.

#### 3. **pr-title.yml** - PR Title Validation

Checks that pull request titles follow Conventional Commits, keeping the
changelog input clean.

#### 3b. **pr-labeler.yml** - PR Labels

Labels PRs from their changed files (area, `tool:<name>`, size, dependency
changes) and Conventional-Commit title. Runs on `pull_request`, same-repo
branches only (forks get a read-only token and are skipped); it checks out the
base commit and never runs PR code. It used `pull_request_target` until every
run started failing at startup from 2026-12-02.

#### 4. **stale.yml** - Stale Issue Management

Marks and closes inactive issues on a schedule (`actions/stale`).

#### 5. **releases.yml** - Release Automation

Tag-triggered (`v*.*.*`): builds the app, publishes all three Docker image
variants (Docker Hub + GHCR, multi-arch), and drafts a GitHub release with the
changelog. Each pushed image carries a build SBOM (`sbom: true`) and SLSA
provenance (`provenance: mode=max`) attestation and is **signed with cosign**
keyless (Sigstore/OIDC - `id-token: write`, no stored keys). See "Supply chain"
below for verification.

#### 6. **docker-nightly-release.yml** - Docker Publishing

Nightly (and manual) build+publish of the three `:nightly*` image variants, with
the same SBOM + provenance attestations and keyless cosign signing as the
release workflow.

#### 7. **ocr-assets.yml** - OCR Asset Publishing

Publishes the Tesseract OCR assets (engine + every supported language, `fast`
and `best`) to the first-party R2 bucket behind `assets.thetech.network`, under a
path versioned by the tesseract.js and tesseract.js-core versions
(`tesseract/<js>-core<core>/`, from `getAssetsVersion()` in
`scripts/ocr-assets.config.mjs`, shared with `vite.config.ts`: a core update
with the same tesseract.js version still gets a new path). Because that
path is immutable, a version only needs publishing once: the workflow runs on
manual dispatch and when the tesseract.js version or the asset scripts change on
main, and a `check` step reads the published `manifest.json` and **skips prepare +
upload when the version is already complete** (so re-runs don't re-download
~200 MB of tessdata for nothing); a `force` dispatch input re-publishes anyway.
The language set + quality sources live in `scripts/ocr-assets.config.mjs` (the sources are pinned to tessdata commits, never `@main`: the published path is immutable; every language file's SHA-256 is in `scripts/ocr-assets.sha256.json`, checked by prepare after download and by sync before upload, so update the hashes together with a commit) (shared
by prepare and sync so the manifest check stays in lockstep). It prepares the
assets (`scripts/prepare-tesseract.mjs` with `OCR_ALL_LANGS=1 OCR_BEST=1`) and
mirrors them with `scripts/sync-ocr-assets.mjs`, which shells out to the
pre-installed `aws` CLI (R2 speaks the S3 API - no AWS SDK added to the repo) and
writes the manifest on success. Needs the `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID` and
`R2_SECRET_ACCESS_KEY` secrets; it no-ops (staying green) until they are
configured. The Image-to-text (OCR) tool fetches these assets same-origin-free at
runtime, which is why the CSP allows `assets.thetech.network` on
`script-src`/`connect-src`.

#### 7b. **figlet-assets.yml** - Figlet Font Publishing

The same pattern as `ocr-assets.yml`, for the ASCII Art Text Generator
(`ascii-text-drawer`). It publishes figlet's font definitions (`.flf`) to the
same R2 bucket under a path versioned by the installed **figlet** version
(`figlet/<version>/fonts/`), and the tool fetches them from
`assets.thetech.network` at runtime (`connect-src`; no new CSP origin - the host
is already allowed for OCR). The font-path URL is built from the figlet version
injected into the app (`import.meta.env.FIGLET_VERSION`, resolved in
`vite.config.ts`), so it can never drift from the bundled engine - the earlier
breakage was a hard-coded `figlet@1.6.0` unpkg URL that mismatched the installed
version and was CSP-blocked. Runs on manual dispatch and when the figlet version
(`package.json`/lockfile) or the asset scripts change on main; a `check` step
skips prepare + upload when the version is already published. So when Renovate
bumps figlet, the merge to main republishes the new version's fonts automatically.
Scripts: `scripts/prepare-figlet-fonts.mjs` (stages `node_modules/figlet/fonts`
into `public/figlet/<version>/`) and `scripts/sync-figlet-assets.mjs` (mirrors to
R2 via the `aws` CLI, writes the manifest). Same `R2_*` secrets; no-ops until
configured. A `VITE_FIGLET_ASSETS_BASE_URL` env override forces a specific host
(e.g. same-origin for an offline build).

#### 8. **visual-regression-goldens.yml** - Visual Regression (validate + auto-create)

The workflow that owns visual regression (`src/visual-regression.e2e.spec.ts`)
so `ci.yml` doesn't run it. It runs when tool code changes (path-filtered to
`src/tools/**` plus the spec/config/**deps**/workflow), and a `scope` step reads
the diff to test **only the added/modified tools** (`--grep`), not the whole
catalogue — so it stays cheap. (A change to the spec, Playwright config,
**dependencies** (`package.json`/`pnpm-lock.yaml` — a rendering lib or
Playwright/browser bump can shift every golden), or the workflow itself
validates the full suite, since those can affect every tool. A dep bump that
shifts existing goldens fails here — never a silent rewrite — which is the
signal to refresh via the manual workflow.)
The scoped tools run across a per-browser matrix (Chromium + Firefox + WebKit);
each leg validates, and only if that fails does it create any missing goldens
(`--update-snapshots=missing`, which never rewrites an existing golden) and
**re-validate** — that second pass is the gate:

- an **existing** tool's golden is compared normally — a real rendering change
  **fails** the job, so regressions stay caught pre-merge on all three browsers
  (refresh it via the manual `visual-regression-update` workflow below);
- a tool with **no golden yet** (e.g. a brand-new tool) has its golden
  **created** on the spot; the re-validate then passes, so the check goes green
  in the same run — no manual dispatch needed. (When the changed tool's golden
  already exists and matches, the first validation passes and the
  create/re-validate are skipped — a single run.)

Newly created goldens are committed straight back to the PR branch (only *new*,
untracked files), with a `[skip ci]` message; disjoint per-browser subfolders +
a fetch+rebase+retry push loop let the three legs commit concurrently. Same-repo
PRs only auto-commit (a fork head branch isn't writable — its goldens are
uploaded as an artifact instead). Needs `contents: write`. The spec also
holds two app-shell snapshots (`app-shell-sidebar-light`/`-dark`: the sidebar's
first category, on a selected tool), and a change to the sidebar's own files
(`CollapsibleToolMenu.vue`, `MenuLayout.vue`, `base.layout.vue`, `themes.ts`)
runs those. Other *shared* UI (`src/ui`, the rest of `src/components`, global
styles) does **not** trigger it — refresh broadly with the manual workflow after
such a change.

#### 8b. **visual-regression-update.yml** - Visual Golden Refresh (manual bulk overwrite)

Manual (`workflow_dispatch`) job that **overwrites** the visual-regression golden
snapshots on CI's pinned browsers (Chromium + Firefox + WebKit matrix) and
commits them back to the dispatched branch (with a `[skip ci]` message; also
uploads them as an artifact in case the branch is protected). Run it after an
**intentional UI change** to a covered tool, to refresh the goldens the diff
would otherwise fail on. (New tools no longer need this — the auto workflow above
creates their missing goldens; this is only for *rewriting* existing ones.) Needs
`contents: write`.

> Static analysis (SAST) runs via GitHub code-scanning **default setup**
> (configured in repo settings), not a workflow file in this repo. The Trivy
> image SARIF (from **ci.yml**'s docker-image job) is uploaded into the same
> code-scanning surface under its own `trivy-*` categories, so container CVEs
> and CodeQL findings share the Security tab.

### Concurrency

CI uses concurrency groups to cancel outdated runs:

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.event.pull_request.number || github.ref }}
  cancel-in-progress: true
```

---

## Common Patterns

### Composables

#### Copy to Clipboard

```typescript
import { useCopy } from '@/composable/copy';

const { copy } = useCopy({
  source: computed(() => myValue.value),
  text: 'Custom success message'
});

// Later
await copy();
```

#### Validation

```typescript
import { useValidation } from '@/composable/validation';

const value = ref('');
const { validation } = useValidation({
  source: value,
  rules: [
    {
      message: 'Invalid input',
      validator: (val) => val.length > 0,
    },
  ],
});

// In template
<c-input-text
  v-model:value="value"
  :validation-rules="validation.rules"
/>
```

#### File Download

```typescript
import { downloadBase64 } from '@/composable/downloadBase64';

downloadBase64({
  source: base64String,
  filename: 'output.txt',
  mimeType: 'text/plain',
});
```

### Utility Patterns

#### Error Handling with Defaults

```typescript
import { withDefaultOnError } from '@/utils/defaults';

const result = computed(() =>
  withDefaultOnError(
    () => riskyOperation(input.value),
    'default value'
  )
);
```

#### Storage with Reactivity

```typescript
// Uses VueUse's useStorage
const setting = useStorage('tool-name--setting-key', defaultValue);

// Automatically synced with localStorage
// Reactive across tabs
```

### Component Patterns

#### Two-way Binding

```typescript
// Parent
<MyComponent v-model:value="text" />

// Child component
const props = defineProps<{ value: string }>();
const emit = defineEmits(['update:value']);

const value = useVModel(props, 'value', emit);
```

#### Conditional Rendering

```vue
<template>
  <!-- Use v-if for expensive components -->
  <c-card v-if="showCard">
    <ExpensiveComponent />
  </c-card>

  <!-- Use v-show for toggling visibility -->
  <div v-show="isVisible">
    Toggle content
  </div>
</template>
```

---

## Important Notes

### Security

- **No sensitive operations**: All tools run client-side
- **Input sanitization**: Validate and sanitize user input
- **XSS prevention**: Use DOMPurify for HTML sanitization
- **Cloudflare deployment**: Cloudflare is served by a **Worker** (`wrangler.toml`
  + `worker/index.ts`), not Pages. It serves the built SPA from the static-assets
  binding (`public/_headers` applies, same as before) and, via an R2 binding
  (`OCR_ASSETS` → the `thetechnetwork-assets` bucket), serves the OCR assets
  **same-origin** under `/tesseract/*` (and the reserved `/scribe/*`). Same-origin
  serving is what lets same-origin-only OCR engines (scribe.js) run on Cloudflare;
  Vercel/Netlify instead fetch those assets from the cross-origin CDN
  `assets.thetech.network`. Deploy runs via Cloudflare Workers Builds (`pnpm
  install && pnpm build`, then `wrangler deploy`); locally `pnpm cf:dev` /
  `pnpm cf:deploy`, typecheck with `pnpm cf:typecheck`. wrangler is not a
  dependency: every script runs it through `scripts/wrangler.mjs`, which pins
  the version (`pnpm dlx wrangler@<version>`; Renovate bumps it). Never call an
  unpinned `pnpm dlx wrangler`.
- **Response headers**: The Vercel/Netlify/Cloudflare deploy configs
  (`vercel.json`, `netlify.toml`, `public/_headers`) and all three Docker image
  variants (nginx config in `docker/nginx.conf.template`, static-web-server
  config in `docker/sws.toml`) set `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, a `Permissions-Policy` and a **Content-Security-Policy**.
  The app ships **no ads**, and counts visits only where a build turns that on
  (see **Visit counts**), so the CSP allows **no third-party origins**. The single allowance beyond `'self'` is the **first-party** asset
  host `https://assets.thetech.network` (an R2 bucket): it serves the Tesseract
  engine + language data for the Image-to-text tool - on `script-src` (the
  tesseract.js worker/core load via `importScripts`) and `connect-src` (the wasm
  + `.traineddata` fetches) - and the figlet font definitions for the ASCII Art
  Text Generator, on `connect-src` (see `figlet-assets.yml`). The other
  relaxations are
  `'unsafe-eval'` (mathjs evaluates expressions at runtime) and `style-src
  'unsafe-inline'` (naive-ui's runtime CSS-in-JS); `worker-src 'self' blob:`
  covers Monaco. Note `script-src` carries **no** `'unsafe-inline'`, and
  `object-src`/`base-uri`/`form-action`/`frame-ancestors` are locked down. All
  six header sources carry the **same** policy, the docker-image CI job asserts
  its presence on every variant, and both the base policy and the cross-origin
  OCR asset path were validated in a real browser (mathjs, Monaco, canvas,
  tiptap, OCR, …) with zero violations. The remaining `'unsafe-eval'`/style
  `'unsafe-inline'` are inherent to mathjs and naive-ui.
- **Visit counts** (`src/visits/visits.ts`): off by default. Only a build with
  both `VITE_EYEBALLED_KEY` and `VITE_EYEBALLED_SITE` counts which pages are
  opened, and only when it is served from that site. Such a build also gets the
  one extra `connect-src` origin in `dist/_headers` (never add it to the six
  committed sources), a card on the About page and other wording in `llms.txt`.
  Never set the variables in this repo: a copy must not report to us. What is
  sent comes from the route table, never from the address bar or the page,
  because `useQueryParamOrStorage` puts input in the query. Do not add
  Eyeballed's own script or click recording: they send both.
  `visits.e2e.spec.ts` checks this in a browser.
- **Supply chain**: published images (release + nightly, all variants, both
  registries) ship a build SBOM and SLSA provenance attestation, are signed
  with **cosign keyless** (Sigstore/OIDC; identity = the GitHub Actions workflow,
  recorded in the public transparency log), and additionally carry a
  **cosign-signed CycloneDX SBOM attestation** (generated with
  `anchore/sbom-action`, attested with `cosign attest --type cyclonedx`). Verify
  with `cosign verify` / `cosign verify-attestation --type cyclonedx` (see README
  "Verify image signatures"); the documented identity is the exact workflow
  and ref (`releases.yml@refs/tags/v...`), not a repository prefix. The release
  and nightly workflows are read-only by default (write scopes per job), use no
  Actions cache, and no checkout keeps the token (`persist-credentials: false`). Each image variant's CI Trivy scan runs in two
  tiers: a report-only full audit (includes unfixed CVEs, for visibility) and a
  **blocking** gate that fails only on *fixable* HIGH/CRITICAL.

### AI agents (MCP, WebMCP, llms.txt)

Tools run on the user's device, never on a server: there is deliberately **no
hosted MCP endpoint** (one was built and removed in December 2026). Do not add
one, or anything else that sends tool input to a server. `docs/mcp.md` is the
reference. Two ways to give AI agents the tools:

- **Local MCP server (stdio)** - `src/mcp/main.ts`; `pnpm mcp:build` ->
  `dist-mcp/it-tools-mcp.mjs`, `pnpm mcp:smoke` to check it. The user builds it
  and adds it to their AI client; it is not published or started for them,
  so it is **off unless they set it up**. It makes no network requests.
- **WebMCP, on by default** - `src/ai/webmcp.ts` + `src/ai/use-webmcp.ts`:
  when the browser has `document.modelContext`, the page registers the same
  `search_tools` / `run_tool` over the same catalog, run in the tab. The visitor
  can turn it off with the switch on the About page (local storage
  `ai--webmcp-enabled`, default `true`). The catalog is a lazy chunk, loaded
  only in browsers with the API while the setting is on.

The site is also **AI-readable**: `/llms.txt` and `/llms-full.txt` are built by
the `it-tools:llms-txt` plugin in `vite.config.ts` from the tools' source text
(`src/ai/tool-directory.ts`, `src/ai/llms.ts`), and tool pages carry schema.org
`WebApplication` JSON-LD (`src/ai/structured-data.ts`, rendered in
`tool.layout.vue`), with canonical/`og:url` per page set in `App.vue`. A new
tool appears in all of them automatically once it is registered in
`src/tools/index.ts` with a translated title and description.

The **checks** CI job builds and smoke-tests the local server. The rules that
matter when touching the catalog:

- **Protocol = official SDK**: `@modelcontextprotocol/sdk` (dev dependency,
  bundled, never shipped to the web app) handles lifecycle, framing and the
  transports. `tool-handlers.ts` declares the tools (`createToolHandlers`,
  no SDK import: the browser uses it too) and `server.ts` registers them
  (`createMcpServer`). Tool inputs are validated by the
  small in-repo `schema.ts`, not zod.
- **Two meta tools**: `tools/list` only returns `search_tools` and `run_tool`;
  catalog tools are found and run through them, so the catalog can grow without
  flooding a client's context.
- **Opt-in**: a tool is exposed only via a co-located
  `src/tools/<tool>/<tool>.mcp.ts` (exporting `mcpTools`) imported in
  `src/mcp/catalog.ts`, with at least one real call in `src/mcp/catalog.test.ts`
  (enforced by a test). `run` calls the existing service function.
- **Only pure, bounded computations**: no network/DOM/files (the one exception:
  `lookup_mac_vendor` and `draw_ascii_art` load data the app ships - bundled
  in the local server, the site's own static files in the browser, branched on
  `import.meta.env.SSR`; `run` may then return a promise), numeric inputs
  carry a `minimum`/`maximum`, strings are capped (100k),
  output is capped (1M). Keep out anything whose cost the caller controls
  (regex tester, math evaluator, bcrypt, RSA keygen, SQL formatter; text
  encryption is in, because its scrypt cost is fixed) -
  `docs/mcp.md` lists the exclusions and why. Before exposing a tool that
  parses text, time it on hostile input (unclosed quotes/brackets, deep
  nesting): `format_sql` was removed after 1,000 open parentheses took 27 s.
  If the result can be much longer than the input (pretty-printed nesting,
  repeated keys, aliases), check the parsed value with `src/mcp/bounds.ts`
  before building it: the output cap in `tool-handlers.ts` only runs on the finished
  result.
- `src/mcp/fuzz.test.ts` fuzzes the call handler and every tool's text inputs;
  it must stay green when adding tools.

### Performance

- **Lazy loading**: All tools are lazy-loaded
- **Code splitting**: Automatic per tool
- **Virtual scrolling**: For large lists
- **Debounced inputs**: Use `debouncedRef` for expensive operations

```typescript
import { debouncedRef } from '@/composable/debouncedref';

const input = debouncedRef('', 500); // 500ms debounce
```

### Accessibility

- **Semantic HTML**: Use proper HTML elements
- **ARIA labels**: Add for screen readers
- **Keyboard navigation**: Support tab and enter
- **Focus management**: Proper focus indicators

### Browser Support

- **Modern browsers**: Chrome, Firefox, Safari, Edge
- **ES modules**: Required
- **Service Workers**: For PWA features
- **Local Storage**: For settings persistence

### VSCode Recommended Extensions

From `README.md`:
1. **Volar** - Vue language support
2. **TypeScript Vue Plugin (Volar)** - Vue TypeScript support
3. **ESLint** - Linting
4. **i18n Ally** - i18n management

### VSCode Settings

```json
{
  "editor.formatOnSave": false,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "i18n-ally.localesPaths": ["locales", "src/tools/*/locales"],
  "i18n-ally.keystyle": "nested"
}
```

---

## Quick Reference

### When Creating a New Tool

1. Run: `pnpm script:create:tool tool-name`
2. Implement business logic in `.service.ts`
3. Write unit tests in `.service.test.ts`
4. Build UI in `.vue` file using `c-*` components
5. Add E2E tests in `.e2e.spec.ts`
6. Register in `src/tools/index.ts` under appropriate category
7. Add i18n entries to `locales/en.yml`
8. Test with `pnpm dev`
9. Run tests: `pnpm test && pnpm test:e2e`
10. Lint: `pnpm lint`

### When Modifying Existing Code

1. Read existing code first
2. Follow established patterns
3. Update tests
4. Check TypeScript types
5. Run linter
6. Test manually

### When Debugging

1. Check browser console
2. Use Vue DevTools
3. Check TypeScript errors: `pnpm typecheck`
4. Check ESLint: `pnpm lint`
5. Run tests: `pnpm test`

---

## Additional Resources

- **Repository**: https://github.com/CorentinTh/it-tools
- **Live Site**: https://it-tools.tech
- **Issue Tracker**: https://github.com/CorentinTh/it-tools/issues
- **Contributing**: See README.md

---

*This documentation is maintained for AI assistants. Last updated: 2024-12-22*
