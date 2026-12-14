# IT-Tools MCP server

IT-Tools ships a [Model Context Protocol](https://modelcontextprotocol.io) server
that exposes a growing set of its tools to AI assistants and other MCP clients.
A call runs the same service function as the matching page of the web app, so the
server doubles as a way to exercise the tools' logic without a browser.

**Tools run on your device, never on our server.** That is the whole point of
IT-Tools, and there is deliberately no hosted MCP endpoint. Two ways to give an
AI agent the tools:

- The **local server** (this page) speaks MCP over stdio. You build it from this
  repository and add it to your AI client, which starts it on your own machine
  and runs the tools there. It is not published as a package and nothing
  installs or starts it for you, so it is off unless you set it up.
  It makes no network requests either: the tools run in that local process.
- **WebMCP in the browser, on by default.** Where the browser supports
  [WebMCP](https://github.com/webmachinelearning/webmcp), every page offers the
  same `search_tools` and `run_tool` to the browser's built-in agent, and they
  run in that tab. A visitor can turn it off on the About page ("Let AI agents
  in this browser use these tools"). See [WebMCP](#webmcp).

For AI assistants that only read the site, it also publishes `/llms.txt` and
`/llms-full.txt` and structured data on every tool page; see [AI-readable
site](#ai-readable-site).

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
  offers. `src/mcp/tool-handlers.ts` holds `createToolHandlers()` (the tool
  list and the `tools/call` handler, transport-free, unit-tested directly, and
  free of SDK imports so the browser can use it), and `createMcpServer()`
  registers them on the SDK's `Server`.
- **Opt-in catalog.** A tool is exposed only if it has a
  `src/tools/<tool>/<tool>.mcp.ts` file that is imported in `src/mcp/catalog.ts`.
- **Separate bundle.** `vite.mcp.config.ts` builds `src/mcp/main.ts` into
  `dist-mcp/`. The web app only loads the catalog and the handlers, in their
  own chunk, once a visitor turns WebMCP on; it never loads the SDK.

## Limits

Every call is bounded, so a client cannot make the server do unbounded work:

| Limit | Value | Where |
| --- | --- | --- |
| Any string argument | 100,000 characters (a tool may set a lower `maxLength`) | `MAX_STRING_LENGTH` in `schema.ts` |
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

  With that, the slowest call at 20,000 characters is about 0.26 seconds
  (YAML), and at the limit (100,000) about 0.8 seconds.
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
size), the SQL formatter (parser cost grows with nesting, see above), Markdown/HTML rendering, the HTML to Markdown converter (its HTML parser
is quadratic on unclosed tags: 20,000 unclosed `<b>` took 16 s), the keycode tool (it reads a real key press), and the
file, image, camera and OCR tools. The emoji search tool does not use the page's
fuzzy search (Fuse took about a second for a 100-character query): it matches
whole words, in linear time.

Three tools need more than their arguments, and are in the catalog anyway:

- **Text encryption** (`encrypt_text`, `decrypt_text`): scrypt key derivation
  costs about 0.2 s and 32 MB per call, by design. The cost is fixed (no
  argument raises it), so it is bounded like any other tool. `decrypt_text`
  rejects malformed input before deriving a key.
- **MAC address vendor lookup** (`lookup_mac_vendor`) needs the 4 MB IEEE
  vendor database, and **ASCII art** (`draw_ascii_art`) needs figlet's fonts.
  The local server bundles both (the database and all fonts are in
  `it-tools-mcp.mjs`), so it still makes no network requests. In the browser
  (WebMCP) they are loaded the way the pages load them: the database is the
  site's own static file, and fonts come from the first-party asset host
  (`assets.thetech.network`, see `figlet-assets.yml`). Only the data is
  fetched; the agent's input never leaves the tab. The branch is on
  `import.meta.env.SSR`, so the web build has no bundled copy.
  figlet re-joins a word for every letter and again to break it, so an
  unbroken word costs about the square of its length (1,000 characters took
  40 s in the "Doh" font, 100 took 1.2 s): `draw_ascii_art` accepts 80
  characters, which takes at most 0.4 s in any font and width.

Those tools return a promise, which `run_tool` awaits; every other tool answers
synchronously.

The local stdio server has no authentication, rate limiting or CPU budget,
because its only client is the process that started it, and the SDK's stdio
transport puts no limit on the size of one message (malformed lines are dropped
without a reply). That is why it is never exposed on a network.

## WebMCP

`src/ai/webmcp.ts` registers `search_tools` and `run_tool` with
`document.modelContext.registerTool()` (or `navigator.modelContext` in early
previews), from the same `createToolHandlers()` as the local server, so the same
input and output limits apply. `src/ai/use-webmcp.ts` keeps the visitor's
choice in local storage (`ai--webmcp-enabled`, default `true`), registers the
tools while it is on, and aborts the registration's signal, which unregisters
them, as soon as it is turned off. In a browser without the API nothing is
registered and the About page says so. The tools run in the page: the browser
passes the agent's arguments to `execute`, and the arguments never go over the
network. The only requests are the data files two tools share with their pages
(the MAC vendor database and figlet fonts, see above).

## AI-readable site

- **`/llms.txt` and `/llms-full.txt`** ([llmstxt.org](https://llmstxt.org)):
  every tool's title, page and description by category; the full file adds
  keywords and the matching local MCP tool names. The `it-tools:llms-txt` plugin
  in `vite.config.ts` builds them from the tools' source text
  (`src/ai/tool-directory.ts`: `src/tools/index.ts`, each tool's `index.ts`,
  `locales/en.yml`) and `src/ai/llms.ts`. Links are relative; set
  `VITE_SITE_URL` at build time to make them absolute.
- **Structured data**: each tool page carries schema.org `WebApplication`
  JSON-LD (`src/ai/structured-data.ts`), plus its own description and Open
  Graph title and description; the home page carries `WebSite`. Every page has a
  canonical link and `og:url` for its own path (`App.vue`).

History: until December 2026 there was a remote MCP endpoint, first meant to run
the catalog on a Cloudflare Worker and then reduced to a tool directory. It was
never deployed and was removed: running tools on a server is against what
IT-Tools is for, and the pieces above serve the same need on the device.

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

- it is a pure computation over its arguments (no network, DOM, files, timers
  or global state). The one exception is loading data that ships with the app,
  as `lookup_mac_vendor` and `draw_ascii_art` do: bundled in the local server,
  the site's own static data in the browser, never a request that carries the
  arguments. Such a tool returns a promise;
- its cost is bounded by the input limits. Give counts and sizes a tight
  `maximum`, and keep out anything whose running time the caller controls
  (user-supplied regular expressions, expression evaluators, work factors);
- throwing is its only failure mode, with a message that is safe to show.

`run` may return a string (sent as is) or any JSON-serialisable value (sent as
pretty-printed JSON).
