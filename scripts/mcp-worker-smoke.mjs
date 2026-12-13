// Smoke test for the remote MCP endpoint (dist-mcp/it-tools-mcp-worker.mjs):
// runs the web app's Worker, which serves /mcp, in the real Workers runtime
// (workerd, through `wrangler dev`) with the production wrangler.toml. Checks
// that it finds tool pages, cannot run a tool, and keeps its request limits.
// This is what catches things that only break on Workers (runtime WebAssembly
// compilation, Node-only APIs). Run with `pnpm mcp:smoke:worker` after
// `pnpm mcp:build:worker`.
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

function findCall(query) {
  return { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'find_tool', arguments: { query } } };
}

async function findTool(query) {
  const response = await post(findCall(query));
  assert.equal(response.status, 200, `find_tool: HTTP ${response.status}`);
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
  assert.deepEqual(list.result.tools.map(tool => tool.name), ['find_tool']);

  // Information only: it links to the tool's page and cannot run a tool.
  const found = JSON.parse((await findTool('base64 string')).content[0].text);
  assert.match(found.tools[0].url, /^https?:\/\/[^/]+\/base64-string-converter$/);
  const run = await (await post({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'run_tool', arguments: { name: 'base64_encode', arguments: { text: 'secret' } } } })).json();
  assert.match(run.error.message, /does not run tools/);

  // Request limits.
  assert.equal((await fetch(endpoint)).status, 405);
  assert.equal((await post('{')).status, 400);
  assert.equal((await post([findCall('a')])).status, 400);
  assert.equal((await post(findCall('a'.repeat(20 * 1024)))).status, 413);
  assert.equal((await findTool('a'.repeat(201))).isError, true);

  // The rate limit binding (60 requests a minute per client) answers 429.
  let limitedAfter;
  for (let sent = 1; sent <= 120 && limitedAfter === undefined; sent++) {
    const response = await post(findCall('a'));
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
