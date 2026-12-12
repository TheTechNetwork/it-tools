import type { Readable, Writable } from 'node:stream';
import type { createMcpServer } from './server';
import { createInterface } from 'node:readline';

// Newline-delimited JSON-RPC over stdio. stdout carries protocol messages
// only; nothing here writes logs, so tool arguments never leave the process.
export const MAX_LINE_LENGTH = 1_000_000;

export function serveStdio({ server, input, output }: {
  server: ReturnType<typeof createMcpServer>;
  input: Readable;
  output: Writable;
}) {
  const lines = createInterface({ input, crlfDelay: Number.POSITIVE_INFINITY });

  lines.on('line', (line) => {
    if (line.trim() === '') {
      return;
    }

    const response = line.length > MAX_LINE_LENGTH
      ? JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: `Message too large (limit ${MAX_LINE_LENGTH} characters).` } })
      : server.handleLine(line);

    if (response !== undefined) {
      output.write(`${response}\n`);
    }
  });

  return lines;
}
