# IT-Tools MCP server

IT-Tools ships a [Model Context Protocol](https://modelcontextprotocol.io) server
that exposes a growing set of its tools to AI assistants and other MCP clients.
A call runs the same service function as the matching page of the web app, so the
server doubles as a way to exercise the tools' logic without a browser.

**Status: local only.** The server speaks MCP over stdio and is started by the
client on your own machine. There is no hosted endpoint.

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
  payloads). At full size the slowest call seen was about 1.3 seconds
  (`format_sql`, which is why its input is capped at 20,000 characters), the
  next slowest under half a second; `Object.prototype` stays clean. The run
  also found a library error message that echoed 32 kB of input back, which is
  why error messages are truncated.
- **Dependencies**: the bundle contains only what the exposed services import
  (parsers and formatters such as `yaml`, `smol-toml`, `json5`, `sql-formatter`,
  `xml-js`, `ua-parser-js`, plus `uuid`, `jose`, `netmask`, `cronstrue`,
  `colord`, `fuse.js`, `mime`, ...); `pnpm audit --prod` reports no known
  vulnerabilities. The only package added for the server is the MCP SDK.
- **No side effects**: catalog tools are pure computations. The server opens no
  sockets or files and logs nothing, so arguments (which may be secrets, e.g. an
  HMAC key) are never written anywhere.

Deliberately **not** in the catalog, because a caller could make them expensive
or because they need a browser: the regex tester (catastrophic backtracking),
the math evaluator (expression evaluation), bcrypt and RSA key generation (CPU
cost by design), Markdown/HTML rendering, anything that fetches data, and the
file, image, camera and OCR tools.

Known gaps that are acceptable for a local process but must be closed before any
network-facing deployment:

- A tool call runs synchronously and cannot be interrupted. The limits above
  bound it in practice; a remote endpoint additionally needs a hard CPU budget.
- The SDK's stdio transport puts no limit on the size of one message (malformed
  lines are dropped without a reply).
- There is no authentication or rate limiting, because the only client is the
  local process that started the server.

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
