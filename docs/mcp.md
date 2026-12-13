# IT-Tools MCP server

IT-Tools ships a [Model Context Protocol](https://modelcontextprotocol.io) server
that exposes a growing set of its tools to AI assistants and other MCP clients.
A call runs the same service function as the matching page of the web app, so the
server doubles as a way to exercise the tools' logic without a browser.

**Two ways to use it.** Locally, the server speaks MCP over stdio and is started
by the client on your own machine. Remotely, the same catalog is served at
`https://tools.thetech.network/mcp` by the web app's Cloudflare Worker, with a
CPU budget and rate limiting; see [Remote endpoint](#remote-endpoint).

## Run it

```sh
pnpm install
pnpm mcp:build   # writes dist-mcp/it-tools-mcp.mjs (one self-contained file)
pnpm mcp:smoke   # optional: starts it and checks a few calls
```

Then point an MCP client at the built file, for example with Claude Code:

```sh
claude mcp add it-tools -- node /absolute/path/to/it-tools/dist-mcp/it-tools-mcp.mjs
```

or in a client that takes a JSON config:

```json
{
  "mcpServers": {
    "it-tools": { "command": "node", "args": ["/absolute/path/to/it-tools/dist-mcp/it-tools-mcp.mjs"] }
  }
}
```

It needs Node.js 22.18 or newer and nothing else: no network access, no files,
no environment variables.

## How a client uses it

The catalog is meant to grow to most of the app's tools, so they are not listed
one by one (that would fill a client's context with schemas it will never use).
`tools/list` returns two tools:

| Tool | Purpose |
| --- | --- |
| `search_tools` | Find catalog tools by keyword. Returns each match's name, description and input schema. |
| `run_tool` | Run one catalog tool: `{ "name": "base64_encode", "arguments": { "text": "hello" } }`. |

A failing tool (bad input, undecodable data, ...) returns a normal result with
`isError: true` and a one-line reason, so the client can correct itself. JSON-RPC
errors are reserved for protocol mistakes (unknown method, malformed call).

## Design

- **Official SDK for the protocol.** Lifecycle, version negotiation, JSON-RPC
  framing and the stdio transport come from `@modelcontextprotocol/sdk` (the
  reference implementation), so the server follows the standard as it evolves.
  It is a dev dependency: it is bundled into `dist-mcp/` and never reaches the
  web app. Only its server core is imported (which brings `zod` and `ajv`);
  its HTTP pieces (`express`, `hono`, ...) are installed but not bundled.
- **Thin server definition.** `src/mcp/server.ts` only declares what the server
  offers: `createToolHandlers()` (the tool list and the `tools/call` handler,
  transport-free and unit-tested directly) and `createMcpServer()`, which
  registers them on the SDK's `Server`. A network transport would reuse both.
- **Opt-in catalog.** A tool is exposed only if it has a
  `src/tools/<tool>/<tool>.mcp.ts` file that is imported in `src/mcp/catalog.ts`.
- **Separate bundle.** `vite.mcp.config.ts` builds `src/mcp/main.ts` into
  `dist-mcp/`. The web app does not import any of it.

## Limits

Every call is bounded, so a client cannot make the server do unbounded work:

| Limit | Value | Where |
| --- | --- | --- |
| Any string argument | 100,000 characters locally, 20,000 on the remote endpoint (a tool may set a lower `maxLength`) | `MAX_STRING_LENGTH` in `schema.ts`, `REMOTE_MAX_STRING_LENGTH` in `http.ts` |
| Numeric arguments | each declares a `minimum` and `maximum` (required by the type) | `mcp.types.ts` |
| Tool output | 1,000,000 characters, else the call fails | `MAX_OUTPUT_LENGTH` in `server.ts` |
| Tool error message | truncated to 500 characters | `MAX_ERROR_LENGTH` in `server.ts` |
| `search_tools` results | 20 | `server.ts` |

Arguments are validated before a tool runs: unknown keys, wrong types,
out-of-range numbers and values outside an `enum` are rejected, and the tool
receives a prototype-free object holding only the properties it declared.

## Security notes

What was checked for the local server (see `src/mcp/fuzz.test.ts`, which keeps
the first two in CI):

- **Call fuzzing**: random and malformed `tools/call` parameters (including
  `__proto__` and `constructor` keys at every level) always produce a
  well-formed result or a clean rejection; nothing throws out of the handler.
  The built server was also fed 30,000 random JSON-RPC lines and a 5 MB line
  over stdio: every response was well-formed and it kept answering.
- **Tool fuzzing**: every free-text argument of every catalog tool is fed
  pathological strings at the size limit (deep nesting, YAML alias bombs,
  repeated delimiters, NUL bytes, astral characters, prototype-pollution
  payloads); `Object.prototype` stays clean. The run also found a library error
  message that echoed 32 kB of input back, which is why error messages are
  truncated.
- **Worst-case cost**: a wider set of hostile inputs (unclosed quotes and
  brackets, nested lists and maps, repeated keywords) was timed against every
  tool. Two results changed the catalog:
  - `sql-formatter` is super-linear in bracket nesting: 1,000 open parentheses
    took 27 seconds. No input cap makes that safe, so `format_sql` was
    **removed** from the catalog.
  - The YAML parser is quadratic on unclosed quotes: 100,000 `"` characters
    took 8 seconds. The two YAML inputs are capped at 20,000 characters.

  The tools added later (text hashing, text statistics, string obfuscation,
  date-time, color, IBAN and phone-number parsing, SVG placeholders) were timed
  the same way: the slowest call is 14 ms at 100,000 characters, and the parsers
  among them only accept 100 characters.
  The JSON diff compares each level with the levels below it, so its cost
  grows with the square of the nesting depth (76 ms at 1,000 levels): `diff_json`
  refuses documents nested more than 100 levels deep.

  A security audit (December 2026) found that length caps do not bound every
  result: a short input can describe a huge one (deep nesting pretty-printed
  with indentation, a long key repeated for each array item in XML, a header
  repeated in every CSV record, YAML aliases, chained `..` in JSONPath), and
  the output cap is only checked once the result exists. Tools that can do
  this now check the parsed input first with the helpers in
  `src/mcp/bounds.ts`: nesting is limited to 100 levels and the estimated
  result to the 1,000,000-character output cap, before anything is built
  (`sort_json_keys`, `yaml_to_json`, `json_to_xml`, `csv_to_json`,
  `decode_jwt`, `format_xml`, `json_to_typescript`). `yaml_to_json` allows 10
  aliases per anchor, JSONPath stops at 100,000 nodes per step, and
  `json_to_typescript` accepts at most 500 objects (naming its interfaces
  costs about the cube of that: 800 objects took 0.66 s). A heading regex in
  the Markdown table of contents backtracked quadratically on long runs of
  spaces and is now a loop. A new tool whose result can outgrow its input
  should use the same helpers; the hostile cases are in the "fails cleanly"
  list of `src/mcp/catalog.test.ts`.

  With that, the slowest call at the remote limit (20,000 characters) is about
  0.26 seconds (YAML), and at the local limit (100,000) about 0.8 seconds.
- **Dependencies**: the bundle contains only what the exposed services import
  (parsers and formatters such as `yaml`, `smol-toml`, `json5`,
  `xml-js`, `ua-parser-js`, plus `uuid`, `jose`, `netmask`, `cronstrue`,
  `colord`, `fuse.js`, `mime`, `date-fns`, `ibantools`, `libphonenumber-js`, ...); `pnpm audit --prod` reports no known
  vulnerabilities. The only package added for the server is the MCP SDK.
- **No side effects**: catalog tools are pure computations. The server opens no
  sockets or files and logs nothing, so arguments (which may be secrets, e.g. an
  HMAC key) are never written anywhere.

Deliberately **not** in the catalog, because a caller could make them expensive
or because they need a browser: the regex tester (catastrophic backtracking),
the math evaluator (expression evaluation), bcrypt and RSA key generation (CPU
cost by design), the X.509 certificate parser (it verifies the certificate's own
signature, so the caller picks the RSA modulus and exponent and with them the
cost), the JWT generator (signing is asynchronous, and the caller picks the key
size), the SQL formatter (parser cost grows with nesting, see above), Markdown/HTML rendering, anything that fetches data, and the
file, image, camera and OCR tools.

The local stdio server has no authentication, rate limiting or CPU budget,
because its only client is the process that started it, and the SDK's stdio
transport puts no limit on the size of one message (malformed lines are dropped
without a reply). The remote endpoint below closes each of those for network
use.

## Remote endpoint

`src/mcp/http.ts` serves the same catalog over MCP's Streamable HTTP transport,
and `src/mcp/worker.ts` wraps it as a Worker-shaped `fetch` handler. `pnpm
mcp:build:worker` bundles that into `dist-mcp/it-tools-mcp-worker.mjs`, and the
**web app's Worker** (`worker/index.ts`, `wrangler.toml`) sends `/mcp` to it:
`wrangler.toml` runs that build as its `[build]` command and aliases the import
to the bundle. So Cloudflare Workers Builds deploys the endpoint together with
the site on every merge to `main`. Only the Cloudflare deployment serves `/mcp`;
the Vercel, Netlify and Docker deployments serve the web app only.

It used to be a separate Worker (`wrangler.mcp.toml`, deployed by hand). It was
merged into the site's Worker in December 2026 so that it ships with the site
through Workers Builds. The CPU limit now applies to the whole Worker, which is
harmless: the site's other Worker paths only stream files from R2, and static
assets are served before the Worker runs.

```sh
pnpm mcp:build:worker   # writes dist-mcp/it-tools-mcp-worker.mjs
pnpm mcp:smoke:worker   # runs the site's Worker in workerd and checks /mcp calls + limits
pnpm cf:dev             # local site + endpoint at http://localhost:8787/mcp (after pnpm build)
```

The endpoint is public and stateless: no sessions, no cookies, no credentials,
no logging, nothing stored. What bounds a caller:

| Protection | Value | Where |
| --- | --- | --- |
| CPU per request | 1,000 ms, enforced by the platform (the request is killed, error 1102) | `limits.cpu_ms` in `wrangler.toml` |
| Requests per client | 60 per minute per IPv4 address or IPv6 /64, then `429` with `Retry-After` | `ratelimits` in `wrangler.toml`, `rateLimitKey` in `http.ts` |
| No rate limiter available | `503` (fails closed: binding missing or erroring) | `http.ts` |
| Request body | 256 kB, then `413` (checked while reading, not only from `Content-Length`) | `DEFAULT_MAX_BODY_BYTES` in `http.ts` |
| String arguments | 20,000 characters | `REMOTE_MAX_STRING_LENGTH` in `http.ts` |
| Messages per request | one; JSON-RPC batches are refused with `400` | `http.ts` |
| Methods | `POST` only (`OPTIONS` for CORS); `GET`/`DELETE` answer `405` | `http.ts` |

A tool call is synchronous and cannot be interrupted from inside the Worker, so
the CPU limit is the backstop behind the input limits: the slowest call measured
at the remote limits is about a quarter of the budget.

How it was checked: `src/mcp/http.test.ts` covers every row above except the CPU
limit and drives the endpoint with the SDK's own HTTP client;
`scripts/mcp-worker-smoke.mjs` (CI) runs the site's Worker in workerd with the
production config and confirms tool calls, the size and batch limits and a real
`429` from the rate-limit binding. The whole catalog test suite also passes
against the Worker: `MCP_ENDPOINT=http://localhost:8787/mcp pnpm exec vitest run
src/mcp/catalog.test.ts` (raise the rate limit in a local copy of the config
first). That run is what found that the default build of the hashing library
compiles WebAssembly at runtime, which Workers forbid; the Worker bundle uses
its pure-JS build instead (`vite.mcp.config.ts`).

Operating notes:

- **Workers Paid plan.** `limits.cpu_ms` needs it; the Free plan has a fixed
  10 ms CPU budget, which is too little for the larger inputs.
- **The CPU limit is not enforced by local tooling**, so it has not been seen
  to trigger. To confirm it, send a slow call with the limit temporarily
  lowered and check for error 1102.
- **Rate limits are approximate and per Cloudflare location** (that is how the
  binding works). For a strict or global cap, add a WAF rate limiting rule on
  the route as well.
- **No authentication, by design**: the tools are pure functions and hold no
  data. Do not add a tool that reads anything private without adding auth
  first.
- **It ships with the site.** Every merge to `main` deploys it, so a change to
  `src/mcp` must pass the worker smoke test in CI like any other site change.

## Add a tool to the catalog

1. Create `src/tools/<tool>/<tool>.mcp.ts` exporting `mcpTools: McpTool[]`. Call
   the tool's existing service function from `run`; do not re-implement logic.

   ```ts
   import type { McpTool } from '@/mcp/mcp.types';
   import { textToBase64 } from '@/utils/base64';

   export const mcpTools: McpTool[] = [
     {
       name: 'base64_encode', // snake_case, verb first
       title: 'Base64 encode text',
       description: 'Encode UTF-8 text as Base64. Returns the Base64 string.',
       keywords: ['base64', 'encode'],
       input: {
         properties: { text: { type: 'string', description: 'Text to encode.' } },
         required: ['text'],
       },
       run: ({ text }: { text: string }) => textToBase64(text),
     },
   ];
   ```

2. Import it in `src/mcp/catalog.ts`.
3. Add at least one real call (and the failure cases) to
   `src/mcp/catalog.test.ts`; a test fails if an exposed tool has none.

Only add a tool when all of these hold:

- it is a pure, synchronous computation over its arguments (no network, DOM,
  files, timers or global state);
- its cost is bounded by the input limits. Give counts and sizes a tight
  `maximum`, and keep out anything whose running time the caller controls
  (user-supplied regular expressions, expression evaluators, work factors);
- throwing is its only failure mode, with a message that is safe to show.

`run` may return a string (sent as is) or any JSON-serialisable value (sent as
pretty-printed JSON).
