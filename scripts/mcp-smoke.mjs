// Smoke test for the built MCP server (dist-mcp/it-tools-mcp.mjs): starts it the
// way an MCP client would, speaks JSON-RPC over stdio and checks the answers.
// Run with `pnpm mcp:smoke` after `pnpm mcp:build`.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import process from 'node:process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const serverPath = fileURLToPath(new URL('../dist-mcp/it-tools-mcp.mjs', import.meta.url));
const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'inherit'] });
const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();

let nextId = 1;
async function request(method, params) {
  const id = nextId++;
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  const { value, done } = await lines.next();
  assert.equal(done, false, `server closed its output before answering ${method}`);
  const response = JSON.parse(value);
  assert.equal(response.id, id);
  return response;
}

async function runTool(name, args) {
  const { result } = await request('tools/call', { name: 'run_tool', arguments: { name, arguments: args } });
  return result;
}

const timeout = setTimeout(() => {
  console.error('MCP smoke test timed out');
  child.kill();
  process.exit(1);
}, 30_000);

try {
  const init = await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'mcp-smoke', version: '0' } });
  assert.equal(init.result.protocolVersion, '2025-06-18');
  assert.equal(init.result.serverInfo.name, 'it-tools');
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);

  const list = await request('tools/list');
  assert.deepEqual(list.result.tools.map(tool => tool.name).sort(), ['run_tool', 'search_tools']);

  const search = await request('tools/call', { name: 'search_tools', arguments: { query: 'base64' } });
  assert.match(search.result.content[0].text, /base64_encode/);

  const encoded = await runTool('base64_encode', { text: 'hello' });
  assert.equal(encoded.content[0].text, 'aGVsbG8=');

  const failure = await runTool('base64_decode', { base64: '!!' });
  assert.equal(failure.isError, true);

  const unknown = await request('resources/list');
  assert.equal(unknown.error.code, -32601);

  console.log(`MCP smoke test passed (${init.result.serverInfo.name} ${init.result.serverInfo.version})`);
}
finally {
  clearTimeout(timeout);
  child.stdin.end();
}
