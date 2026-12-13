// Work budgets for catalog tools.
//
// Input strings are capped by length (schema.ts) and results by length
// (server.ts), but a short input can still describe a huge result: deep
// nesting pretty-printed with indentation, or a YAML alias repeated many
// times. The output cap is only checked once the result exists, so a tool
// that might build such a result checks the parsed value first with the
// helpers below. See docs/mcp.md ("Worst-case cost").

// Longest result a tool may return, in characters.
export const MAX_OUTPUT_LENGTH = 1_000_000;

// Deepest nesting a tool accepts in a parsed document. JSON.stringify and the
// recursive formatters the tools use need one stack frame per level, and
// pretty-printing writes indentation that grows with the square of the depth.
export const MAX_NESTING_DEPTH = 100;

export class McpLimitError extends Error {}

function tooLarge(): never {
  throw new McpLimitError(`The result would be longer than ${MAX_OUTPUT_LENGTH} characters. Use a smaller input.`);
}

function tooDeep(maxDepth: number): never {
  throw new McpLimitError(`The document is nested more than ${maxDepth} levels deep.`);
}

// Throws unless JSON.stringify(value, null, indent) stays within the output cap
// and the value is nested at most maxDepth levels deep. The walk is iterative
// and stops as soon as either limit is passed, so it costs at most about as
// much as writing a result of the maximum length. A value that is referenced
// several times (a YAML alias) is counted every time, as JSON.stringify writes
// it every time.
export function assertJsonOutputBounded(
  value: unknown,
  { indent = 2, maxDepth = MAX_NESTING_DEPTH, maxLength = MAX_OUTPUT_LENGTH }: { indent?: number; maxDepth?: number; maxLength?: number } = {},
): void {
  let size = 0;
  const stack: [unknown, number][] = [[value, 0]];

  while (stack.length > 0) {
    const [node, depth] = stack.pop()!;

    if (node !== null && typeof node === 'object') {
      if (depth >= maxDepth) {
        tooDeep(maxDepth);
      }
      // Brackets, plus the line break and indentation of the closing one.
      size += 3 + indent * depth;
      const isArray = Array.isArray(node);
      const keys = isArray ? undefined : Object.keys(node);
      const count = isArray ? node.length : keys!.length;
      for (let index = 0; index < count; index++) {
        // Line break, indentation, separator, and for objects the quoted key, colon and space.
        size += 2 + indent * (depth + 1) + (isArray ? 0 : keys![index].length + 4);
        if (size > maxLength) {
          tooLarge();
        }
        stack.push([isArray ? node[index] : (node as Record<string, unknown>)[keys![index]], depth + 1]);
      }
    }
    else {
      size += typeof node === 'string' ? node.length + 2 : String(node).length;
    }

    if (size > maxLength) {
      tooLarge();
    }
  }
}
