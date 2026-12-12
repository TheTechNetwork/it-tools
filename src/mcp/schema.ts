import type { McpPropertySchema, McpToolArguments, McpToolInput } from './mcp.types';

// Hard ceiling, whatever an individual tool declares. It bounds the work a
// single call can trigger; see docs/mcp.md ("Limits"). A server may lower it
// (the remote endpoint does) but never raise it.
export const MAX_STRING_LENGTH = 100_000;

export class McpInputError extends Error {}

export function toJsonSchema(input: McpToolInput, maxStringLength = MAX_STRING_LENGTH) {
  return {
    type: 'object' as const,
    properties: Object.fromEntries(
      Object.entries(input.properties).map(([name, schema]) => [
        name,
        schema.type === 'string' ? { ...schema, maxLength: Math.min(schema.maxLength ?? maxStringLength, maxStringLength) } : schema,
      ]),
    ),
    required: [...(input.required ?? [])],
    additionalProperties: false as const,
  };
}

function validateProperty(name: string, schema: McpPropertySchema, value: unknown, maxStringLength: number): string | number | boolean {
  if (schema.type === 'string') {
    if (typeof value !== 'string') {
      throw new McpInputError(`"${name}" must be a string.`);
    }
    const maxLength = Math.min(schema.maxLength ?? maxStringLength, maxStringLength);
    if (value.length > maxLength) {
      throw new McpInputError(`"${name}" must be at most ${maxLength} characters long.`);
    }
    if (schema.enum && !schema.enum.includes(value)) {
      throw new McpInputError(`"${name}" must be one of: ${schema.enum.join(', ')}.`);
    }
    return value;
  }

  if (schema.type === 'boolean') {
    if (typeof value !== 'boolean') {
      throw new McpInputError(`"${name}" must be a boolean.`);
    }
    return value;
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new McpInputError(`"${name}" must be a finite number.`);
  }
  if (schema.type === 'integer' && !Number.isInteger(value)) {
    throw new McpInputError(`"${name}" must be an integer.`);
  }
  if (value < schema.minimum || value > schema.maximum) {
    throw new McpInputError(`"${name}" must be between ${schema.minimum} and ${schema.maximum}.`);
  }
  return value;
}

// Returns a fresh, prototype-free object holding only declared properties,
// with defaults applied. Throws McpInputError on anything else.
export function validateArguments(input: McpToolInput, rawArguments: unknown, maxStringLength = MAX_STRING_LENGTH): McpToolArguments {
  if (typeof rawArguments !== 'object' || rawArguments === null || Array.isArray(rawArguments)) {
    throw new McpInputError('Arguments must be an object.');
  }

  const declared = new Map(Object.entries(input.properties));
  const validated: McpToolArguments = Object.create(null);

  for (const [name, value] of Object.entries(rawArguments)) {
    const schema = declared.get(name);
    if (!schema) {
      throw new McpInputError(`Unknown argument "${name}". Expected: ${[...declared.keys()].join(', ') || 'none'}.`);
    }
    if (value !== undefined && value !== null) {
      validated[name] = validateProperty(name, schema, value, maxStringLength);
    }
  }

  for (const [name, schema] of declared) {
    if (validated[name] === undefined) {
      if (schema.default !== undefined) {
        validated[name] = schema.default;
      }
      else if (input.required?.includes(name)) {
        throw new McpInputError(`Missing required argument "${name}".`);
      }
    }
  }

  return validated;
}
