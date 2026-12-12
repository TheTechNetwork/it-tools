# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## Version 2026.12.12-a8ee64c

### ⚠ Breaking changes
-  drop Node.js 20 support, require Node >=22.18 (9f227dc)

### Features
-  a recipe builder, chaining tools into a pipeline (#1082) (0c5a694)
-  vendor the mdi icons this app uses, dropping @iconify-json/mdi (#1078) (b214eb2)
-  take the unabandoned fork of qrcode (#1076) (5e957b5)
-  take the unabandoned forks of @regexper/render and pdf-signature-reader (#1072) (7590e4a)
-  replace hygen with a script, as create-tool.mjs already does (#1071) (4561fc0)
- **tools**: add CSS unit converter, JSONPath query and Markdown editor (#864) (089115d)
- **encryption**: replace crypto-js with authenticated @noble ciphers (#855) (50f1d7b)
- **file-hash**: add file checksum tool + move hashing tools to @awasm/noble (#854) (f189b48)
- **text-diff**: language dropdown with syntax highlighting (#839) (46f46cc)
- **tools**: add X.509 certificate parser (#838) (09c9694)
-  accessibility, unit-test coverage, and figlet/PWA fixes (#831) (eb13a7e)
- **slugify-string**: add separator/lowercase options and internationalise four tools (#775) (2911b0a)
- **case-converter**: add Pascal_Snake_Case (f7f09a8)
- **uuid-generator**: add UUID v6/v7 and internationalise two tools (#766) (8ebfd9b)
-  add Unicode inspector, Markdown TOC generator, and JSON sort keys tools (#761) (da07fa2)
-  add HTML to Markdown, string escape/unescape, and number-to-words tools (#760) (98c3119)
-  add JSON to TypeScript, CSV to JSON, and duration converter tools (#758) (6cc35ce)
-  three new tools, JWT signer, plus token-generator and FormatTransformer improvements (#756) (a098eda)
- **ocr**: PDF support, batch uploads, and a fast/best quality toggle (#749) (2f9df36)
- **cloudflare**: deploy via Worker with R2 binding + document OCR assets (#747) (0a1bcc2)
- **tool**: Image to text (OCR) tool (Tesseract, client-side) + first-party CDN asset delivery (#746) (4f99879)
- **security**: remove Plausible + AdSense tracking and add a strict Content-Security-Policy (#741) (29ff020)
- **docker**: add rootless and distroless image variants with supply-chain hardening (#726) (fb7327d)

### Bug fixes
- **ci,docker**: Ubuntu 26.04 runners (Playwright cache, Podman 5 IPv6) and PR Labeler startup failure (#1281) (a8ee64c)
- **types**: pass strict template checks for TS 7.1 + Vue content mapper (#1251) (19193c2)
- **deps**: update dependency vue-i18n to v11.4.22 [security] (#1220) (c0d8836)
- **deps**: update dependency dompurify to v3.5.0 [security] (#1216) (02e46e8)
- **deps**: update dependency node-forge to v1.4.4 [security] (#1212) (33c5c8a)
- **ci**: restore green CI (typecheck + nginx CVE gate) (#1210) (28421f8)
- **deps**: update dependency node-forge to v1.4.1 [security] (#1169) (88c7a1f)
- **deps**: update dependency markdown-it to v15.0.3 [security] (#1166) (fc85081)
- **deps**: update dependency dompurify to v3.4.16 [security] (#1046) (5115583)
- **docker**: cache-bust the apk upgrade layer so image rebuilds pick up Alpine fixes (#1007) (86a5840)
- **docker**: patch Alpine packages in nginx images so base-image CVEs don't block CI (#961) (f5c67af)
- **renovate**: resolve trivy-action from GitHub Releases (#863) (20d8b03)
- **text-diff**: configure Monaco worker so the diff renders, and slim the bundle (#837) (d7cf8e3)
- **ascii-text-drawer**: drop trailing slash from figlet fontPath (404 on R2) (#834) (a25ce7e)
- **figlet-assets**: use aws s3 sync so the first publish finishes in time (#833) (5867866)
-  allow-list JWT parser example token in Trivy secret scan (#823) (0349515)
-  correct overly permissive regex range in token-generator test (#821) (b99b15d)
- **bcrypt**: polyfill node global/process so the tool works in production (#778) (6fabd52)
- **ocr**: fail fast when language data is unavailable instead of hanging (#750) (7f2d3a5)
- **meta-tag-generator**: emit content= on meta tags instead of value= (#745) (68bb823)
- **build**: migrate optimizeDeps.esbuildOptions to rolldownOptions (#737) (61e190c)
- **security**: set security headers on Cloudflare Pages via _headers (#728) (3c0f648)
- **downloadBase64**: use lookup for extension-to-mime-type resolution (#706) (6cf4380)
-  add packages field to pnpm-workspace.yaml for pnpm 9 compat (225e144)

### Performance
- **pwa**: update prompt, offline asset caching, vendor chunk splitting (#835) (1c81b63)
- **mac-address-lookup**: fetch OUI database as a JSON asset (#722) (ff73fa5)

### Refactoring
-  inline exports in models/helpers (finish CodeQL use-before-declaration) (#887) (c52610e)
- **home**: replace abandoned vuedraggable with vue-draggable-plus (#886) (bcfe189)
-  inline exports on declarations (fix CodeQL use-before-declaration) (#885) (e23f4ff)
- **crypto**: drop crypto-browserify polyfill, clearing the last CVE (#884) (eda536b)
- **toml**: replace abandoned iarna-toml-esm with smol-toml (#881) (11b92ab)
- **markdown**: consolidate on markdown-it, drop marked (#858) (1a3ba83)
- **icons**: migrate from frozen @vicons/tabler to @tabler/icons-vue (#857) (b0510c5)
- **tools**: name files after their tool directory for consistency (#830) (5bf4fe7)
- **deps**: vendor the abandoned @it-tools/bip39 and @it-tools/oggen packages (#744) (d927460)

### Tests
-  cover the operations the recipe builder registers (#1090) (f62c3c3)
- **e2e**: add Firefox + WebKit visual-regression goldens (#824) (5a49407)
- **unit**: close logic-layer branch-coverage gap (93.99% → 96.46%) (#822) (57099b2)
- **e2e**: full-catalogue visual regression (95 of 100 tools) (#815) (5f98eb4)
- **e2e**: expand visual regression + add golden-refresh workflow (#811) (9b72909)
-  raise unit coverage to the logic-layer ceiling (69% -> 97%) (#794) (7a2e057)
- **e2e**: activate the visual-regression pilot (#793) (00da363)
- **e2e**: unify sharded reports into one HTML report + visual-regression pilot (#792) (de66457)
-  guard against i18n key leaks and tool load crashes (#782) (0259e5b)
- **e2e**: add e2e coverage for 59 tools and strengthen weak specs (#780) (3102863)
- **i18n**: add tool i18n coverage floor and internationalise the recent tools (#762) (d16baee)
-  scope unit coverage to the logic layer, add an auto-ratcheting floor (#716) (e3b7bfc)
-  comprehensive unit test coverage — extract services from tool components (#703) (5033595)
-  add unit tests for 6 untested services (a1743dc)

### Continuous integration
- **docker**: add Podman build job and docs; fix multi-arch build timeout (#1280) (a13961a)
- **coverage**: report coverage to GitHub Code Quality (#882) (7be152f)
- **pr-title**: skip draft PRs, validate on ready-for-review (#880) (4bfb846)
- **pr-labeler**: add new-tool, dependency-change and change-type labels (#876) (02c64f1)
- **pr-labeler**: tag dependency PRs with the tools that use the updated package (#875) (0bcafc8)
-  raise Playwright system-deps install timeouts for slow apt mirrors (#849) (9a1b7ff)
-  speed up e2e by using runner cores and fewer shards (#789) (9a0fb91)
- **ocr-assets**: skip re-sync when the version is already published (#755) (5f4295a)
- **security**: upload Trivy findings to code scanning and add dependency review (#739) (66595a6)
- **security**: add signed SBOM attestation and a report-only Trivy audit (#734) (8ddda14)
- **security**: sign images with cosign and make Trivy scan blocking (#730) (7af198e)
-  harden nginx image and verify the real Docker build in CI (#720) (63f07dc)
-  security headers on hosted deploys, renovate automerge (#717) (42e3fee)
-  single-source node version from .nvmrc, expand lint scope (#715) (64ef7a9)
-  harden installs, add actionlint, migrate stale bot, add security policy (#711) (85aede6)
-  gate node-compat on toolchain changes so risky PRs are checked pre-merge (68a97bb)
-  consolidate workflows to cut PR CI time while keeping thoroughness (709d253)

### Chores
- **deps**: update dependency dompurify@<3.4.13 to v3.5.0 [security] (#1215) (1e3be18)
-  inherit the abandonment verdicts from unabandoned/renovate-config (#1070) (5c9b95e)
- **deps**: update dependency dompurify@<3.4.13 to v3.4.16 [security] (#1045) (30f0740)
- **renovate**: rebase PRs on main before merge to prevent stale-base merges (#877) (ba32926)
- **renovate**: adopt config:best-practices and enforce supply-chain pins (#865) (ebec1ac)
- **renovate**: stop flagging the BIP39 wordlist's ideographic space (#852) (f452068)
- **i18n**: internationalise the FormatTransformer converter tools (16 tools + shared component) (#776) (0a6882e)
- **coverage**: ratchet thresholds after adding the Pascal_Snake_Case test (c96482d)
- **tracking**: remove leftover tracking references (#765) (0c778a7)
- **i18n**: reach 100% tool i18n coverage (fix metric + translate remaining tools) (#763) (4d84396)
-  add editorconfig and pr-title lint, cache docker build, refresh CLAUDE.md (#721) (59705fa)
-  consolidate on renovate, add docker healthcheck, pin runners (#712) (a109cf7)
-  fix broken coverage tooling (9acabad)
-  regenerate auto-import declarations (9add3b4)
- **readme**: remove sponsors section (#1733) (#620) (6469101)

### Other
-  Remove Vite build cache from e2e workflow (#571) (63c17f9)
-  Claude/review GitHub workflows vk l4f (#568) (1e6186a)
-  Fix ESLint configuration for UnoCSS plugin (#505) (0c8dad6)
-  Fix PWA configuration for vite-plugin-pwa 1.2.0 (#504) (32c68d3)
-  Fix release workflow by removing package-lock=false from .npmrc (#500) (25d30ea)
-  Fix deprecated set-output command in nightly workflow (#498) (0189265)
-  Update package.json Version (92061fe)

### I18n
-  internationalise the in-tool UI of the remaining 63 tools (#779) (def581f)
-  internationalise the crypto category tools (#777) (ed8fa7b)
- **qr-code-generator**: internationalise the in-tool UI (c3a69b0)
- **case-converter**: internationalise the in-tool UI (eba1bfe)

### Dependencies
- 651 dependency updates via Renovate (security fixes are listed above).

## Version 2024.10.22-7ca5933

### Features
- **new tool**: Regex Tester (and Cheatsheet) (#1030) (f5c4ab1)
- **new tool**: Markdown to HTML (#916) (87984e2)
- **new-tool**: add email normalizer (#1243) (318fb6e)
- **new tools**: JSON to XML and XML to JSON (#1231) (f1a5489)
- **lorem-ipsum**: add button to refresh text lorem-ipsum (#1213) (e1b4f9a)
- **base64**: Base64 enhancements (#905) (30144aa)

### Bug fixes
- **favorites**: store favorites regardless of languages (#1202) (7ca5933)
- **emoji-picker**: debounced search input (#1181) (76a19d2)
- **format-transformer**: set overflow for output area width (#787) (b430bae)
- **jwt-parser**: prevent UI overflow on small screen (#1095) (dd4b7e6)

### Refactoring
- **regex-tester**: better description (7251700)

### Chores
- **sponsors**: fern sponsor banners (#1314) (f962c41)
- **readme**: updated logos (#1294) (6709498)

### Documentation
- **author**: updated author links (#1316) (1c35ac3)

## Version 2024.05.13-a0bc346

### Features
- **i18n**: added German translation (#1038) (2c2fb21)
- **new tool**: Outlook Safelink Decoder (#911) (d3b32cc)
- **new tool**: ascii art generator (#886) (fe349ad)
- **i18n**: get locales on build (#880) (dc04615)
- **i18n**: added vi tools translations (#876) (079aa21)
- **i18n**: added zh tools translations (#874) (9c6b122)
- **i18n**: added missing locale files in tools (#863) (7f5fa00)
- **i18n**: added vietnamese language (#859) (1334bff)
- **i18n**: added spanish language (#854) (85b50bb)
- **i18n**: added portuguese language (#813) (c65ffb6)
- **i18n**: added ukrainian language (#827) (693f362)
- **new-tool**: yaml formater (#779) (fc06f01)
- **new-tool**: added unicode conversion utilities (#858) (c46207f)

### Bug fixes
- **language**: English language cleanup (#1036) (221ddfa)
- **url-encoder, validation**: typo in validation of url-encoder.vue #1024 (cb5b462)
- **integer base converter**: support bigint (#872) (9eac9cb)
- **bcrypt tool**: allow salt rounds up to 100 (#987) (23f82d9)

### Refactoring
- **lint**: removed extra semi (33e5294)
- **auto-imports**: regen auto imports (1242842)
- **home**: lightened tool cards (#882) (a07806c)
- **home**: removed n-grid to prevent layout shift (#881) (10e56b3)
- **i18n**: added locales per tool (#861) (95698cb)

### Chores
- **issues**: prevent empty issues (#1078) (a0bc346)
- **issues**: removed old issue templates (#1077) (5a7b0f9)
- **node**: upgraded node version in CI workflows (b59942a)
- **version**: release 2024.05.10-33e5294 (38d5687)
- **issues**: improved issues template (2852c30)
- **issues**: improved bug issue template (#1046) (a799234)

### Documentation
- **changelog**: update changelog for 2024.05.10-33e5294 (9dfd347)

## Version 2023.12.21-5ed3693

### Features

- **i18n**: improve chinese i18n (#757) (2e56641)
- **i18n**: add tooltip and favoriteButton i18n (#756) (a1037cf)
- **i18n**: add Chinese translation base (#718) (8f99eb6)
- **new tool**: pdf signature checker (#745) (4781920)
- **new tool**: numeronym generator (#729) (e07e2ae)

### Bug fixes

- **jwt-parser**: jwt claim array support (#799) (5ed3693)
- **camera-recorder**: stop camera on navigation (#782) (80e46c9)
- **doc**: updated create new tool command in readme (#762) (7a70dbb)
- **base64-file-converter**: fix downloading of index.html content without data preambula (#750) (043e4f0)
- **docker**: rollback armv7 in docker releases (#741) (205e360)
- **eta**: corrected example (#737) (821cbea)

### Refactoring

- **about, i18n**: improved i18n dx with markdown (#753) (bd3edcb)
- **token, i18n**: complete fr translation (#752) (de1ee69)
- **uuid generator**: uuid version picker (#751) (38586ca)
- **case converter**: no split on lowercase, uppercase and mocking case (#748) (ca43a25)
- **ui**: replaced legacy n-upload with c-file-upload (#747) (7fe47b3)
- **token**: added password in token generator keywords (#746) (16ffe6b)
- **bcrypt**: fix input label align (#721) (093ff31)

### Chores

- **deps**: switched from oui to oui-data for mac address lookup (#693) (0fe9a20)
- **deps**: update unocss monorepo to ^0.57.0 (#638) (2e396d8)
- **docker**: added armv7 plateform for docker releases (#722) (fe1de8c)

## Version 2023.11.02-7d94e11

### Features

- **i18n**: language selector (#710) (e86fd96)

### Bug fixes

- **dockerfile**: revert replacement of nginx image with non-privileged one (#716) (7d94e11)
- **encryption**: alert on decryption error (#711) (02b0d0d)

### Refactoring

- **math-evaluator**: improved description (e87f4b1)
- **math-evaluator**: improved search and UX (#713) (58de897)

## Version 2023.11.01-e164afb

### Features

- **command-palette**: clear prompt on palette close (#708) (d013696)
- **command-palette**: added about page in command palette (99b1eb9)
- **new tool**: random MAC address generator (#657) (cc3425d)
- **case-converter**: added mocking case (#705) (681f7bf)
- **date-converter**: added excel date time format (#704) (f5eb7a8)
- **i18n**: token generator (#688) (02e68d3)
- **i18n**: home page (#687) (00562ed)
- **i18n**: support for i18n in .ts files (#683) (ebb4ec4)
- **i18n**: tool card (#682) (84a4a64)
- **i18n**: about page (#680) (a2b53c2)
- **i18n**: 404 page (#679) (35563b8)
- **new tool**: text to ascii converter (#669) (b2ad4f7)
- **new tool**: ULID generator (#623) (5c4d775)
- **new tool**: add wifi qr code generator (#599) (0eedce6)
- **new tool**: iban validation and parser (#591) (3a63837)
- **new tool**: text diff and comparator (#588) (81bfe57)

### Bug fixes

- **deps**: fix issue on slugify (#593) (#673) (720201a)
- **deps**: update dependency monaco-editor to ^0.43.0 (#620) (e371ef7)
- **deps**: update dependency sql-formatter to v13 (#606) (c7d4562)

### Refactoring

- **ui**: better ui demo preview menu (#664) (015c673)
- **color-converter**: improved color-converter UX (#701) (abb8335)
- **docker**: improved docker config (#700) (020e9cb)
- **c-table**: added description on c-table for accessibility (b408df8)
- **ci**: reduced timeout in e2e (#666) (88b8818)
- **ui**: new c-table ui component (#665) (ee4c853)
- **ui**: removed n-page-header component in user-agent parser (#663) (cbf58fd)
- **ui**: removed n-p components in about page (#662) (a757a51)
- **ui**: switched naive tooltip components to custom ones (#661) (025f556)
- **spelling**: minor corrections to phrasing/spelling (#596) (8a30b6b)
- **i18n**: merge tools scoped locales with global ones (#612) (233d556)
- **c-key-value-list**: got rid of table for layout (#611) (7ab9204)
- **CI**: run e2e against built app and no longer vercel (#610) (18dd140)
- **bcrypt**: fix typo (#604) (e18bae1)

### Chores

- **deps**: clean unused dependencies (#709) (e164afb)
- **deps**: update docker/setup-qemu-action action to v3 (#627) (4365226)
- **deps**: update docker/setup-buildx-action action to v3 (#626) (57ecda1)
- **deps**: update docker/login-action action to v3 (#625) (d8d7a3b)
- **deps**: update docker/build-push-action action to v5 (#624) (d36b18f)
- **deps**: update dependency node to v18.18.2 (#674) (eea9f91)
- **deps**: update dependency node to v18.18.0 (#636) (2d2dffb)
- **deps**: update actions/checkout action to v4 (#613) (4972159)
- **deps**: update dependency unplugin-icons to ^0.17.0 (#609) (f035f48)
- **deps**: update dependency @intlify/unplugin-vue-i18n to ^0.13.0 (#597) (d1dff42)
- **deps**: update dependency @antfu/eslint-config to ^0.41.0 (#585) (a9cd91c)
- **deps**: update dependency typescript to ~5.2.0 (#587) (f3e14fc)

### Doc

- **readme**: added contributors list (#622) (557b304)
- **hosting**: added cloudron in the other hosting solutions section (#589) (06c3547)

## Version 2023.08.21-6f93cba

### Features

- **copy**: support legacy copy to clipboard for older browser (#581) (6f93cba)
- **new tool**: string obfuscator (#575) (c58d6e3)

### Bug fixes

- **deps**: update dependency sql-formatter to v12 (#520) (2bcb77a)

### Chores

- **deps**: switched to fucking typescript v5 (#501) (76b2761)
- **deps**: update dependency @antfu/eslint-config to ^0.40.0 (#552) (6ff9a01)
- **deps**: update dependency prettier to v3 (#564) (a2b9b15)
- **deps**: removed @typescript-eslint/parser (#563) (144f86e)
- **deps**: removed ts-pattern (#565) (0f1f659)

## Version 2023.08.16-9bd4ad4

### Features

- **Case Converter**: Add lowercase and uppercase (#534) (7b6232a)
- **new tool**: emoji picker (#551) (93f7cf0)
- **ui**: added c-select in the ui lib (#550) (dfa1ba8)
- **new-tool**: password strength analyzer (#502) (a9c7b89)
- **new-tool**: yaml to toml (e29b258)
- **new-tool**: json to toml (ea50a3f)
- **new-tool**: toml to yaml (746e5bd)
- **new-tool**: toml to json (c7d4f11)
- **command-palette**: random tool action (ec4c533)
- **config**: allow app to run in a subfolder via BASE_URL (#461) (6304595)
- **new-tool**: percentage calculator (#456) (b9406a4)
- **new-tool**: json to csv converter (69f0bd0)
- **new tool**: xml formatter (#457) (a6bbeae)
- **chmod-calculator**: added symbolic representation (#455) (f771e7a)
- **enhancement**: use system dark mode (#458) (cf7b1f0)
- **phone-parser**: searchable country code select (d2956b6)
- **new tool**: camera screenshot and recorder (34d8e5c)
- **base64-string-converter**: switch to encode and decode url safe base64 strings (#392) (0b20f1c)

### Bug fixes

- **deps**: update dependency uuid to v9 (#566) (5e12991)
- **deps**: update dependency mathjs to v11 (#519) (7924456)
- **deps**: update dependency @vueuse/router to v10 (#516) (ea0f27c)
- **copy**: prevent shorthand copy if source is present in useCopy (#559) (86e964a)
- **c-lib**: hide component library shortcut link in non-dev (#557) (56d74d0)
- **emoji picker**: fix copy button (#556) (e5d0ba7)
- **deps**: update dependency @vueuse/head to v1 (#515) (d12dd40)
- **deps**: update dependency country-code-lookup to ^0.1.0 (#493) (8c72e69)
- **deps**: update dependency @vueuse/head to ^0.9.0 (#492) (cec9dea)
- **i18n**: fallback for demo i18n (12d9e5d)
- **typos**: fixed more typos & uppercase JSON (#475) (9526ed8)
- **about**: typos and wording (#474) (7068610)
- **mime-types**: typos (#470) (c4cec9e)
- **sonar**: took down minor sonar warning (4cbd7ac)
- **readme**: typo (105b21b)
- **ipv4-range-expander**: calculate correct for ip addresses where the first octet is lower than 128 (#405) (8c92d56)
- **ipv4-converter**: removed readonly on input (7aed9c5)

### Refactoring

- **navbar**: consistent spacing in navbar buttons (#507) (30f88fc)
- **ui**: remove n-text (#506) (72c98a3)
- **ui**: replaced some n-input to c-input (#505) (05ea545)
- **json-viewer**: input monospace font (#485) (9125dcf)
- **search**: command palette design (#463) (bcb98b3)
- **c-input-text**: force usage of props with default (1e2a35b)
- **naming**: prevent auto import conflicts for git memo (45c2474)
- **imports**: removed unnecessary imports to vue (fe61f0f)
- **ui**: removed all n-space (4d2b037)
- **ui**: replaced some n-input with c-input-text (f7fc779)

### Chores

- **deps**: update dependency vitest to ^0.34.0 (#562) (9bd4ad4)
- **deps**: update dependency node to v18.17.1 (#560) (65a9474)
- **deps**: update dependency unocss to ^0.55.0 (#561) (85cc7a8)
- **deps**: update dependency @unocss/eslint-config to ^0.55.0 (#553) (4268e25)
- **deps**: update dependency @intlify/unplugin-vue-i18n to ^0.12.0 (#526) (d1c8880)
- **deps**: update docker/login-action action to v2 (#512) (99bc84c)
- **deps**: update dependency jsdom to v22 (#499) (cd5a503)
- **deps**: update dependency @vitejs/plugin-vue-jsx to v3 (#497) (1a60236)
- **deps**: update dependency @vitejs/plugin-vue to v4 (#496) (a249421)
- **deps**: update dependency vite-plugin-pwa to ^0.16.0 (#488) (6498c9b)
- **deps**: update dependency vite to v4 (#503) (f40d7ec)
- **ci**: e2e against vercel deployement (#518) (2e28c50)
- **e2e**: execute e2e against built app (#511) (cf382b5)
- **deps**: update github/codeql-action action to v2 (#513) (0152583)
- **deps**: update node.js to v18 (#514) (38cb61d)
- **deps**: switched from vite-plugin-md to vite-plugin-vue-markdown (#510) (354aed6)
- **deps**: update dependency workbox-window to v7 (#509) (6b8682f)
- **deps**: update dependency vite-svg-loader to v4 (#508) (9e8349d)
- **deps**: update dependency typescript to ~4.9.0 (#481) (f440507)
- **deps**: update dependency vue-tsc to ^0.40.0 (#490) (b0d9a3e)
- **deps**: updated unplugin-auto-import (#504) (5c3bebf)
- **deps**: removed start-server-and-test dependency (8df7cd0)
- **deps**: update dependency c8 to v8 (#498) (6bda2ca)
- **deps**: update dependency @types/jsdom to v21 (#495) (994a1c3)
- **deps**: update node.js to v16.20.1 (#491) (05edaf4)
- **deps**: update dependency vitest to ^0.32.0 (#489) (49eacea)
- **deps**: update actions/checkout action to v3 (#494) (3f7d469)
- **deps**: update dependency unplugin-vue-components to ^0.25.0 (#484) (5f21908)
- **deps**: update dependency unplugin-auto-import to ^0.16.0 (#483) (6cb0845)
- **deps**: update dependency unocss to ^0.53.0 (#482) (38710dc)
- **deps**: update dependency @unocss/eslint-config to ^0.53.0 (#478) (282cfc4)
- **deps**: added renovate.json (#477) (363c2e4)
- **i18n**: tool scoped locales (#471) (1b038c7)
- **wysiwyg-editor**: update tiptap dependencies (732da08)
- **i18n**: setup i18n plugin config (ebfb872)
- **config**: netlify deployment support (#443) (93799af)
- **ci**: shard e2e tests (962a6d6)
- **lint**: switched to a better lint config (33c9b66)

### Refacor

- **transformers**: use monospace font for JSON and SQL text areas (#476) (ba4876d)

### Documentation

- **ide**: updated vscode extensions settings (#472) (847323c)

### Chors

- **deps**: updated vueuse dependency version (8515c24)

## Version 2023.05.14-77f2efc

### Features

- **list-converter**: a small converter who deals with column based data and do some stuff with it (#387) (83a7b3b)
- **new tool**: phone parser and normalizer (ce3150c)

### Bug fixes

- **phone-parser**: use default country code (a43c546)
- **home**: prevent weird blue border on card (3f6c8f0)

### Refactoring

- **ui**: replaced some n-input with c-input-text (77f2efc)

### Chores

- **issues**: updated new tool request issue template (edae4c6)

### Ui-lib

- **new-component**: added text input component in the c-lib (aad8d84)
- **button**: size variants (401f13f)

## Version 2023.04.23-92bd835

### Features

- **ui-lib**: demo pages for c-lib components (92bd835)
- **new-tool**: diff of two json objects (362f2fa)
- **ipv4-range-expander**: expands a given IPv4 start and end address to a valid IPv4 subnet (#366) (df989e2)
- **date converter**: auto focus main input (6d22025)

### Bug fixes

- **ts**: cleaned legacy typechecking warning (e88c1d5)
- **mac-address-lookup**: added copy handler on button click (c311e38)

### Refactoring

- **ui-lib**: prevent c-button to shrink (61ece23)
- **ui**: replaced naive ui cards with custom ones (f080933)
- **clean**: removed unused lodash import (bb32513)
- **clean**: removed useless br tags (74073f5)
- **ui**: getting ride of naive ui buttons (c45bce3)

## Version 2023.04.14-dbad773

### Features

- **new-tool**: http status codes (8355bd2)

### Refactoring

- **uuid-generator**: prevent NaN in quantity (6fb4994)

### Chores

- **release**: create a github release on new version (dbad773)
- **version**: reset CHANGELOG content to support new format (85cb0ff)

## Version 2023.04.14-f9b77b7

### Features

- **new-tool**: http status codes (8355bd2)

### Refactoring

- **uuid-generator**: prevent NaN in quantity (6fb4994)

### Chores

- **release**: create a github release on new version (f9b77b7)
- **version**: reset CHANGELOG content to support new format (85cb0ff)

## Version 2023.04.14-2f0d239

### Features

- **new-tool**: http status codes (8355bd2)

### Refactoring

- **uuid-generator**: prevent NaN in quantity (6fb4994)

### Chores

- **release**: create a github release on new version (2f0d239)
- **version**: reset CHANGELOG content to support new format (85cb0ff)

## Version 2023.04.14-474cae4

### Features

- **new-tool**: http status codes (8355bd2)

### Refactoring

- **uuid-generator**: prevent NaN in quantity (6fb4994)

### Chores

- **release**: create a github release on new version (474cae4)
- **version**: reset CHANGELOG content to support new format (85cb0ff)

## Version v2023.4.13-dce9ff9

_Diff not available_
