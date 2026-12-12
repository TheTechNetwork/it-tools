import { PassThrough } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { createMcpServer } from './server';
import { MAX_LINE_LENGTH, serveStdio } from './stdio';

async function exchange(lines: string[]) {
  const input = new PassThrough();
  const output = new PassThrough();
  const written: string[] = [];
  output.on('data', chunk => written.push(chunk.toString()));

  const readline = serveStdio({ server: createMcpServer({ tools: [], version: '0.0.0' }), input, output });
  const closed = new Promise(resolve => readline.on('close', resolve));

  input.end(lines.join('\n'));
  await closed;

  return written.join('').split('\n').filter(Boolean).map(line => JSON.parse(line));
}

describe('mcp stdio transport', () => {
  it('answers one line per request, in order, and stays silent for notifications and blank lines', async () => {
    const responses = await exchange([
      '{"jsonrpc":"2.0","id":1,"method":"ping"}',
      '',
      '   ',
      '{"jsonrpc":"2.0","method":"notifications/initialized"}',
      '{"jsonrpc":"2.0","id":"two","method":"ping"}\r',
    ]);

    expect(responses).toEqual([{ jsonrpc: '2.0', id: 1, result: {} }, { jsonrpc: '2.0', id: 'two', result: {} }]);
  });

  it('keeps serving after a malformed line', async () => {
    const responses = await exchange(['not json', '{"jsonrpc":"2.0","id":1,"method":"ping"}']);

    expect(responses).toEqual([
      { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error.' } },
      { jsonrpc: '2.0', id: 1, result: {} },
    ]);
  });

  it('rejects an oversized line without parsing it', async () => {
    const huge = `{"jsonrpc":"2.0","id":1,"method":"ping","params":{"pad":"${'x'.repeat(MAX_LINE_LENGTH)}"}}`;
    const responses = await exchange([huge, '{"jsonrpc":"2.0","id":2,"method":"ping"}']);

    expect(responses[0]).toMatchObject({ id: null, error: { code: -32600 } });
    expect(responses[0].error.message).toContain('too large');
    expect(responses[1]).toEqual({ jsonrpc: '2.0', id: 2, result: {} });
  });
});
