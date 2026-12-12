// A deliberately small subset of JSON Schema: enough to describe flat tool
// inputs to a client and to validate them here without a schema library.
export interface McpStringSchema {
  type: 'string';
  description: string;
  enum?: readonly string[];
  maxLength?: number;
  default?: string;
}

export interface McpNumberSchema {
  type: 'number' | 'integer';
  description: string;
  minimum: number;
  maximum: number;
  default?: number;
}

export interface McpBooleanSchema {
  type: 'boolean';
  description: string;
  default?: boolean;
}

export type McpPropertySchema = McpStringSchema | McpNumberSchema | McpBooleanSchema;

export interface McpToolInput {
  properties: Record<string, McpPropertySchema>;
  required?: readonly string[];
}

export type McpToolArguments = Record<string, string | number | boolean | undefined>;

export interface McpTool {
  // snake_case, unique across the catalog
  name: string;
  title: string;
  description: string;
  keywords?: readonly string[];
  input: McpToolInput;
  // Must be a pure computation: no network, no filesystem, no global state.
  run: (args: any) => unknown;
}
