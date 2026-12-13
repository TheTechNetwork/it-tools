// Smoke test for the remote MCP endpoint (dist-mcp/it-tools-mcp-worker.mjs):
// runs the web app's Worker, which serves /mcp, in the real Workers runtime
// (workerd, through `wrangler dev`) with the production wrangler.toml and checks
// tool calls and the request limits.
// This is what catches things that only break on Workers (runtime WebAssembly
// compilation, Node-only APIs). Run with `pnpm mcp:smoke:worker` after
// `pnpm mcp:build:worker`. Note: the CPU limit is not enforced locally.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import process from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { wranglerCommand } from './wrangler.mjs';

const port = 8797;
const endpoint = `http://127.0.0.1:${port}/mcp`;
const root = fileURLToPath(new URL('..', import.meta.url));
const headers = { 'content-type': 'application/json', 'accept': 'application/json, text/event-stream' };

// wrangler.toml serves dist/ as static assets; the CI job that runs this test
// does not build the app, so make sure the directory exists (empty is fine).
mkdirSync(new URL('../dist', import.meta.url), { recursive: true });

// Its own process group, so the workerd child goes away with wrangler.
const wrangler = spawn('pnpm', [...wranglerCommand, 'dev', '--port', String(port), '--ip', '127.0.0.1'], {
  cwd: root,
  detached: true,
  stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: 'true' },
});
let output = '';
wrangler.stdout.on('data', chunk => (output += chunk));
wrangler.stderr.on('data', chunk => (output += chunk));

function post(body, extraHeaders = {}) {
  return fetch(endpoint, { method: 'POST', headers: { ...headers, ...extraHeaders }, body: typeof body === 'string' ? body : JSON.stringify(body) });
}

function toolCall(name, args) {
  return { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'run_tool', arguments: { name, arguments: args } } };
}

async function runTool(name, args) {
  const response = await post(toolCall(name, args));
  assert.equal(response.status, 200, `${name}: HTTP ${response.status}`);
  return (await response.json()).result;
}

async function waitUntilReady() {
  for (let attempt = 0; attempt < 120; attempt++) {
    if (wrangler.exitCode !== null) {
      throw new Error('wrangler dev exited before the Worker was ready');
    }
    try {
      await fetch(`http://127.0.0.1:${port}/`);
      return;
    }
    catch {
      await sleep(1000);
    }
  }
  throw new Error('timed out waiting for wrangler dev');
}

let failed = false;
try {
  await waitUntilReady();

  const init = await (await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'mcp-worker-smoke', version: '0' } } })).json();
  assert.equal(init.result.serverInfo.name, 'it-tools');

  const list = await (await post({ jsonrpc: '2.0', id: 2, method: 'tools/list' })).json();
  assert.deepEqual(list.result.tools.map(tool => tool.name).sort(), ['run_tool', 'search_tools']);

  // One call per kind of dependency that behaves differently on Workers.
  assert.equal((await runTool('base64_encode', { text: 'hello' })).content[0].text, 'aGVsbG8=');
  assert.equal((await runTool('compute_hmac', { message: 'what do ya want for nothing?', secret: 'Jefe' })).content[0].text, '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
  assert.match((await runTool('generate_uuid', {})).content[0].text, /"[0-9a-f-]{36}"/);
  assert.equal((await runTool('yaml_to_json', { yaml: 'a: 1' })).content[0].text, '{\n   "a": 1\n}');
  assert.match((await runTool('xml_to_json', { xml: '<a>1</a>' })).content[0].text, /"a"/);
  assert.equal((await runTool('base64_decode', { base64: '!!' })).isError, true);

  // Request limits.
  assert.equal((await fetch(endpoint)).status, 405);
  assert.equal((await post('{')).status, 400);
  assert.equal((await post([toolCall('base64_encode', { text: 'a' })])).status, 400);
  assert.equal((await post(toolCall('base64_encode', { text: 'a'.repeat(300 * 1024) }))).status, 413);
  assert.equal((await runTool('base64_encode', { text: 'a'.repeat(20_001) })).isError, true);

  // The rate limit binding (60 requests a minute per client) answers 429.
  let limitedAfter;
  for (let sent = 1; sent <= 120 && limitedAfter === undefined; sent++) {
    const response = await post(toolCall('base64_encode', { text: 'a' }));
    await response.arrayBuffer();
    if (response.status === 429) {
      assert.equal(response.headers.get('retry-after'), '60');
      limitedAfter = sent;
    }
  }
  assert.notEqual(limitedAfter, undefined, 'the rate limiter never answered 429');

  console.log(`MCP worker smoke test passed (${init.result.serverInfo.name} ${init.result.serverInfo.version}; rate limited after ${limitedAfter} more requests)`);
}
catch (error) {
  failed = true;
  console.error(output.slice(-4000));
  console.error(error);
}
finally {
  try {
    process.kill(-wrangler.pid, 'SIGTERM');
  }
  catch {}
}
process.exit(failed ? 1 : 0);
