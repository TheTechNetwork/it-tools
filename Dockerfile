# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
#
# Three image variants share one build stage. Build a specific one with
# `docker build --target <standard|rootless|distroless> .`; a plain
# `docker build .` produces the standard image (the last stage) for backward
# compatibility. All three serve the same built app with identical behaviour
# (gzip, security headers, immutable asset caching, no-cache SPA shell, SPA
# fallback) - verified by the docker-image CI job.

# ---------------------------------------------------------------------------
# Shared build stage: install dependencies and build the static app once.
#
# --platform=$BUILDPLATFORM: the output (dist/) is static files, identical for
# every target architecture, so build it once natively on the builder's own
# platform. Without this, a multi-arch build (linux/amd64,linux/arm64) runs the
# whole pnpm install + Vite build under QEMU emulation for arm64, which blew
# the release/nightly 30-minute job timeout. Only the small final stages below
# run per target architecture.
# ---------------------------------------------------------------------------
FROM --platform=$BUILDPLATFORM docker.io/library/node:lts-alpine@sha256:a0b9bf06e4e6193cf7a0f58816cc935ff8c2a908f81e6f1a95432d679c54fbfd AS build-stage
ENV NPM_CONFIG_LOGLEVEL=warn
ENV CI=true
WORKDIR /app

RUN corepack enable

# Copy only dependency files first for better layer caching.
# pnpm-workspace.yaml carries the build-script approvals (allowBuilds) and
# .npmrc the pnpm settings, both needed for a clean --frozen-lockfile install.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm i --frozen-lockfile

# Copy source (changes frequently, placed after deps install) and build.
COPY . .
RUN pnpm build

# ---------------------------------------------------------------------------
# rootless: nginx-unprivileged. Runs as non-root (UID 101), listens on 8080
# (a non-root process cannot bind ports < 1024). Same nginx config as standard,
# only the templated listen port differs.
# ---------------------------------------------------------------------------
FROM docker.io/nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS rootless
# The pinned base digest can lag Alpine security fixes (CI's Trivy gate blocks
# on fixable HIGH/CRITICAL CVEs), so pull in patched OS packages at build time.
# apk needs root; drop back to the image's unprivileged UID afterwards.
#
# APK_UPGRADE_CACHE_BUST: a layer cache (BuildKit / CI's type=gha cache) would
# otherwise replay a stale `apk upgrade` layer forever - the instruction and the
# base digest never change, so the layer is a cache hit even after Alpine ships
# a fix, and the image keeps the vulnerable package. CI passes a per-run value
# so the upgrade re-runs every build (the expensive stages above stay cached).
ARG APK_UPGRADE_CACHE_BUST=0
#
# nginx itself comes from nginx.org's apk repo, not Alpine's, and the base
# image pins it (and its modules) to an exact version, so `apk upgrade` can't
# patch it. Re-add every installed nginx* package unpinned against that repo
# (-X) with --upgrade (plain `apk add` keeps a still-matching installed
# version), so they move together to its latest release. The base image already
# trusts nginx.org's signing key (/etc/apk/keys), so this picks up an nginx
# security release before upstream rebuilds its image.
USER root
RUN echo "apk upgrade (cache bust: ${APK_UPGRADE_CACHE_BUST})" \
  && apk upgrade --no-cache \
  && apk add --no-cache --upgrade \
    -X "https://nginx.org/packages/alpine/v$(cut -d. -f1,2 /etc/alpine-release)/main" \
    $(apk info | grep '^nginx')
USER 101
COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 docker/25-listen-on-ipv6.sh /docker-entrypoint.d/25-listen-on-ipv6.sh
ENV NGINX_PORT=8080
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1

# ---------------------------------------------------------------------------
# distroless: static-web-server on a scratch base. No shell or package manager;
# runs as non-root and listens on 8080. There is no shell for a Docker
# HEALTHCHECK - use an orchestrator HTTP readiness/liveness probe against
# http://<host>:8080/ instead. Serving behaviour matches the nginx variants via
# docker/sws.toml.
# ---------------------------------------------------------------------------
FROM docker.io/joseluisq/static-web-server:2@sha256:ccf2d666ffe5f8ef2ec96bc40f07757605998c04b78f7d8fdb98a584dd4f5717 AS distroless
COPY --from=build-stage /app/dist /public
COPY docker/sws.toml /etc/sws.toml
USER 65534:65534
EXPOSE 8080
CMD ["-w", "/etc/sws.toml"]

# ---------------------------------------------------------------------------
# standard (default target): stock nginx, runs as root. Listens on 8080 like
# the other variants so every image uses the same container port.
# ---------------------------------------------------------------------------
FROM docker.io/library/nginx:stable-alpine@sha256:caf4e1e032a20f9c3c5e28fc7f25ffd768ad8677b4975c54193075997b3a97e3 AS standard
# Same as rootless: patch OS packages so a base-image digest that lags an
# Alpine security fix doesn't trip CI's blocking Trivy gate, and cache-bust the
# layer so a cached build can't replay a stale upgrade, and upgrade nginx from
# nginx.org's repo (see rootless above).
ARG APK_UPGRADE_CACHE_BUST=0
RUN echo "apk upgrade (cache bust: ${APK_UPGRADE_CACHE_BUST})" \
  && apk upgrade --no-cache \
  && apk add --no-cache --upgrade \
    -X "https://nginx.org/packages/alpine/v$(cut -d. -f1,2 /etc/alpine-release)/main" \
    $(apk info | grep '^nginx')
COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 docker/25-listen-on-ipv6.sh /docker-entrypoint.d/25-listen-on-ipv6.sh
ENV NGINX_PORT=8080
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
