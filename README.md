![Status](https://status.thetech.network/api/badge/20/status)  ![Uptime](https://status.thetech.network/api/badge/20/uptime) ![PingResponse](https://status.thetech.network/api/badge/20/ping) ![avg-response](https://status.thetech.network/api/badge/20/avg-response) ![cert-exp](https://status.thetech.network/api/badge/20/cert-exp) ![response](https://status.thetech.network/api/badge/20/response)

<picture>
    <source srcset="./.github/logo-dark.png" media="(prefers-color-scheme: light)">
    <source srcset="./.github/logo-white.png" media="(prefers-color-scheme: dark)">
    <img src="./.github/logo-dark.png" alt="logo">
</picture>

<p align="center">
Useful tools for developer and people working in IT. <a href="https://it-tools.tech">Try it!</a>
</p>

## Functionalities and roadmap

Please check the [issues](https://github.com/CorentinTh/it-tools/issues) to see if some feature listed to be implemented.

You have an idea of a tool? Submit a [feature request](https://github.com/CorentinTh/it-tools/issues/new/choose)!

## Self host

Self host solutions for your homelab. Images are published from this fork
(`thetechnetwork/it-tools`, the actively maintained source) to Docker Hub and
GitHub packages.

**From Docker Hub:**

```sh
docker run -d --name it-tools --restart unless-stopped -p 8080:8080 thetechnetwork/it-tools:latest
```

**From GitHub packages:**

```sh
docker run -d --name it-tools --restart unless-stopped -p 8080:8080 ghcr.io/thetechnetwork/it-tools:latest
```

### Image variants

Three image variants are published to both `thetechnetwork/it-tools` (Docker
Hub) and `ghcr.io/thetechnetwork/it-tools`, each tagged `:latest` and
`:<version>`. All three **listen on port 8080** and serve the same app
identically (gzip, security headers, immutable asset caching, SPA fallback):

| Variant | Tag suffix | Base | User |
| --- | --- | --- | --- |
| **standard** | *(none)* — `:latest` | `nginx:stable-alpine` | root |
| **rootless** | `:latest-rootless` | `nginx-unprivileged` | non-root (101) |
| **distroless** | `:latest-distroless` | `static-web-server` (scratch) | non-root |

The **rootless** and **distroless** variants pair well with a hardened runtime.
The distroless image has no shell, so use an orchestrator HTTP probe against
`/` instead of a Docker `HEALTHCHECK`. Example (rootless):

```sh
docker run -d --name it-tools -p 8080:8080 \
  --read-only --tmpfs /tmp --tmpfs /etc/nginx/conf.d:mode=1777 \
  --cap-drop ALL --security-opt no-new-privileges \
  thetechnetwork/it-tools:latest-rootless
```

With `--read-only`, the nginx variants need a writable `/etc/nginx/conf.d`:
nginx renders its config there at startup. Without it, the container fails
to start or falls back to nginx's stock config, which has no security
headers and no SPA fallback.

> The `-rootless` and `-distroless` tags are published from the first release
> after the variants were introduced. Until then, use the nightly builds:
> `:nightly-rootless` and `:nightly-distroless`.

### Podman

The published images are standard OCI images and run unchanged under
[Podman](https://podman.io/), including rootless Podman. The **rootless** and
**distroless** variants fit it best: they already run as a non-root user and
listen on 8080, so no extra privileges are needed. Use the fully qualified
image name, as Podman may otherwise prompt for which registry a short name
comes from:

```sh
podman run -d --name it-tools -p 8080:8080 \
  --read-only --tmpfs /etc/nginx/conf.d:mode=1777 \
  --cap-drop ALL --security-opt no-new-privileges \
  --health-cmd 'wget -q --spider http://127.0.0.1:8080/ || exit 1' \
  ghcr.io/thetechnetwork/it-tools:latest-rootless
```

Podman mounts a tmpfs on `/tmp` by default with `--read-only`, so only
`/etc/nginx/conf.d` needs adding. Pass the health check explicitly: the
published images use OCI manifests, and Podman ignores a `HEALTHCHECK` in
those. (Drop `--tmpfs` and `--health-cmd` for the distroless variant, which
has neither nginx nor a shell.)

To run it as a systemd service, use a
[Quadlet](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html)
unit. Save this as `~/.config/containers/systemd/it-tools.container` (or
`/etc/containers/systemd/` for a system service):

```ini
[Unit]
Description=IT Tools

[Container]
Image=ghcr.io/thetechnetwork/it-tools:latest-rootless
PublishPort=8080:8080
ReadOnly=true
Tmpfs=/etc/nginx/conf.d:mode=1777
DropCapability=ALL
NoNewPrivileges=true
HealthCmd=wget -q --spider http://127.0.0.1:8080/ || exit 1
HealthInterval=30s
AutoUpdate=registry

[Service]
Restart=always

[Install]
WantedBy=default.target
```

Then `systemctl --user daemon-reload && systemctl --user start it-tools`.
`AutoUpdate=registry` lets `podman auto-update` pull new image releases.
(For a rootless user service that should start at boot without a login,
also run `loginctl enable-linger $USER`.)

**Building locally:** there is no separate `Containerfile`; Podman reads the
`Dockerfile` (and `.dockerignore`) directly. Pass `--format docker`, because
Podman builds OCI-format images by default, and in that format the nginx
variants' `HEALTHCHECK` is dropped:

```sh
podman build --format docker --target rootless -t it-tools:rootless .
```

CI builds the rootless variant with rootless Podman on every Docker-related
change, so the `Dockerfile` stays Podman-compatible.

### Verify image signatures

Every published image (all variants, both registries) is signed with
[cosign](https://docs.sigstore.dev/) using keyless
[Sigstore](https://www.sigstore.dev/) signing — no long-lived keys, the
signer's identity is the GitHub Actions workflow that built it, recorded in the
public transparency log. Before pulling, verify the version you mean to run, with the identity pinned to that version's
release tag (here `v2026.12.12`; replace both):

```sh
cosign verify \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity-regexp '(?i)^https://github\.com/thetechnetwork/it-tools/\.github/workflows/releases\.yml@refs/tags/v2026\.12\.12$' \
  thetechnetwork/it-tools:2026.12.12
```

The identity names the release workflow at that exact tag, so a signature made
by any other workflow, branch or release does not pass. Pinning the version
matters: every release is signed by the same workflow, so an identity that
accepts any `v*.*.*` tag would also accept an older, still validly signed image
if `:latest` were pointed back at it.

For the `:nightly*` images the identity is always
`'(?i)^https://github\.com/thetechnetwork/it-tools/\.github/workflows/docker-nightly-release\.yml@refs/heads/main$'`,
which every past nightly also matches. The certificate records the commit each
nightly was built from: add `--certificate-github-workflow-sha <commit>` with a
recent commit of `main` to accept only that build.

A tag such as `:latest` or `:2026.12.12` can be moved to point at another image;
a digest cannot. Verify the tag once, then deploy the digest that `cosign verify`
printed (`thetechnetwork/it-tools@sha256:...`) so you keep running exactly the
image you checked.

Images also ship a build [SBOM](https://docs.docker.com/build/metadata/attestations/sla-sbom/)
and [SLSA provenance](https://docs.docker.com/build/metadata/attestations/slsa-provenance/)
attestation; inspect them with `docker buildx imagetools inspect thetechnetwork/it-tools:latest`.
On top of that, a CycloneDX SBOM is published as a cosign-signed attestation you
can verify (and pipe into a policy engine or vulnerability scanner):

```sh
cosign verify-attestation --type cyclonedx \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  --certificate-identity-regexp '(?i)^https://github\.com/thetechnetwork/it-tools/\.github/workflows/releases\.yml@refs/tags/v2026\.12\.12$' \
  thetechnetwork/it-tools:2026.12.12
```

### Visit counts

Your copy counts and reports nothing. To count which pages are opened with an
[Eyeballed](https://app.eyeballed.dev) project of your own, set both variables
when you build:

```sh
VITE_EYEBALLED_KEY=pub_... VITE_EYEBALLED_SITE=https://tools.example.com pnpm build
```

It then sends the address of each opened page without its query, the site the
visitor came from and the browser's language, and only from that site. What
people type, paste or generate is never sent, and clicks are not recorded. The
About page tells visitors. The build adds `https://app.eyeballed.dev` to the
policy in `dist/_headers`, which Cloudflare reads. On another host (Netlify,
Vercel, the Docker images), add it to `connect-src` in that host's own file.

### OCR (Image to text) assets

The **Image to text (OCR)** tool runs Tesseract entirely in the browser. It reads
**images and PDFs** (PDF pages are rendered client-side with pdf.js, then OCR'd),
processes **batches** of files, and offers a **Fast / Best** quality toggle
(`tessdata_fast` vs the larger, more accurate `tessdata_best`). The engine (a few
MB of WASM) and the per-language training data (~100 MB+ per quality for the full
set) are too large to bundle into the app, so they are served separately, from a
path **versioned by the tesseract.js and tesseract.js-core versions**
(`tesseract/<js>-core<core>/`, e.g. `tesseract/7.0.0-core7.0.0/`) so the
engine can never drift from its WASM core. Each quality has its own directory:
`tessdata/` (fast) and `tessdata-best/` (best).

**On the hosted site there is nothing to do** — the assets are served for you.
How they reach the browser depends on the platform:

- **Cloudflare** (Worker deployment, `wrangler.toml`): the Worker serves them
  **same-origin** under `/tesseract/*` from the R2 bucket bound as `OCR_ASSETS`.
- **Vercel / Netlify**: the browser fetches them from the first-party CDN
  `https://assets.thetech.network` (a public domain on the same R2 bucket). This
  is the one origin the [CSP](vercel.json) allows beyond `'self'`.

**Publishing / updating the assets** (whoever owns the bucket): the
[`ocr-assets`](.github/workflows/ocr-assets.yml) workflow prepares every language
and mirrors it to R2. It needs three repository secrets — `R2_ACCOUNT_ID`,
`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` — and no-ops (staying green) until
they are set. A first-time setup is:

1. Create the R2 bucket `thetechnetwork-assets`. For the Vercel/Netlify path,
   also connect the public domain `assets.thetech.network` to it and allow the
   site origins with a CORS policy (`GET`/`HEAD`). The Cloudflare Worker path
   uses the binding instead and needs neither.
2. Add the three secrets, then run the **ocr-assets** workflow once
   (Actions → ocr-assets → Run workflow) to publish `tesseract/<version>/`. It
   publishes both `tessdata/` and `tessdata-best/`, so the "Best" quality roughly
   doubles the language-data footprint in the bucket.

**Self-hosting / air-gapped:** build the assets locally and serve them
same-origin — run `OCR_ALL_LANGS=1 pnpm script:ocr:assets` to populate
`public/tesseract/<version>/`, and set `VITE_OCR_ASSETS_BASE_URL=''` so the app
loads them from your own origin instead of the CDN.

<details>
<summary>Upstream images (<code>CorentinTh/it-tools</code>)</summary>

The original upstream project is no longer actively maintained. Its images
listened on port 80 and are kept here for reference:

```sh
docker run -d --name it-tools --restart unless-stopped -p 8080:80 corentinth/it-tools:latest
docker run -d --name it-tools --restart unless-stopped -p 8080:80 ghcr.io/corentinth/it-tools:latest
```

</details>

**Other solutions:**

- [Cloudron](https://www.cloudron.io/store/tech.ittools.cloudron.html)
- [Tipi](https://www.runtipi.io/docs/apps-available)
- [Unraid](https://unraid.net/community/apps?q=it-tools)

## Contribute

### Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) with the following extensions:

- [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur)
- [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin).
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
- [i18n Ally](https://marketplace.visualstudio.com/items?itemName=lokalise.i18n-ally)

with the following settings:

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

### Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin) to make the TypeScript language service aware of `.vue` types.

If the standalone TypeScript plugin doesn't feel fast enough to you, Volar has also implemented a [Take Over Mode](https://github.com/johnsoncodehk/volar/discussions/471#discussioncomment-1361669) that is more performant. You can enable it by the following steps:

1. Disable the built-in TypeScript Extension
   1. Run `Extensions: Show Built-in Extensions` from VSCode's command palette
   2. Find `TypeScript and JavaScript Language Features`, right click and select `Disable (Workspace)`
2. Reload the VSCode window by running `Developer: Reload Window` from the command palette.

### Project Setup

```sh
pnpm install
```

### Compile and Hot-Reload for Development

```sh
pnpm dev
```

### Type-Check, Compile and Minify for Production

```sh
pnpm build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
pnpm test
```

### Lint with [ESLint](https://eslint.org/)

```sh
pnpm lint
```

### Create a new tool

To create a new tool, there is a script that generate the boilerplate of the new tool, simply run:

```sh
pnpm run script:create:tool my-tool-name
```

It will create a directory in `src/tools` with the correct files, and a the import in `src/tools/index.ts`. You will just need to add the imported tool in the proper category and develop the tool.

### AI agents

The tools always run on your device. AI agents can use them in two ways:

- **In the browser** (on by default): where the browser supports [WebMCP](https://github.com/webmachinelearning/webmcp), its built-in agent can find and run the tools in the page. You can turn this off on the About page.
- **On your computer**: build the local [Model Context Protocol](https://modelcontextprotocol.io) server (stdio, no network access) and add it to your AI client. It is off unless you set it up:

```sh
pnpm mcp:build
claude mcp add it-tools -- node "$(pwd)/dist-mcp/it-tools-mcp.mjs"
```

There is no hosted MCP endpoint, so nothing you give a tool is sent to a server. For assistants that only read the site, it publishes [`/llms.txt`](https://llmstxt.org) and `/llms-full.txt`, and structured data on every tool page.

See [docs/mcp.md](docs/mcp.md) for how it works, its limits, and how to expose another tool.

## Contributors

Big thanks to all the people who have already contributed!

[![contributors](https://contrib.rocks/image?repo=corentinth/it-tools&refresh=1)](https://github.com/corentinth/it-tools/graphs/contributors)

## Credits

Coded with ❤️ by [Corentin Thomasset](https://corentin.tech?utm_source=it-tools&utm_medium=readme).

This project is continuously deployed using [vercel.com](https://vercel.com).

Contributor graph is generated using [contrib.rocks](https://contrib.rocks/preview?repo=corentinth/it-tools).

<a href="https://www.producthunt.com/posts/it-tools?utm_source=badge-featured&utm_medium=badge&utm_souce=badge-it&#0045;tools" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=345793&theme=light" alt="IT&#0032;Tools - Collection&#0032;of&#0032;handy&#0032;online&#0032;tools&#0032;for&#0032;devs&#0044;&#0032;with&#0032;great&#0032;UX | Product Hunt" style="width: 250px; height: 54px;" width="250" height="54" /></a>
<a href="https://www.producthunt.com/posts/it-tools?utm_source=badge-top-post-badge&utm_medium=badge&utm_souce=badge-it&#0045;tools" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=345793&theme=light&period=daily" alt="IT&#0032;Tools - Collection&#0032;of&#0032;handy&#0032;online&#0032;tools&#0032;for&#0032;devs&#0044;&#0032;with&#0032;great&#0032;UX | Product Hunt" style="width: 250px; height: 54px;" width="250" height="54" /></a>

## License

This project is under the [GNU GPLv3](LICENSE).
