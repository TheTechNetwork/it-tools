import type { McpTool } from '@/mcp/mcp.types';
import * as cases from './case-converter.service';

const converters = {
  lower: cases.toLowerCase,
  upper: cases.toUpperCase,
  camel: cases.toCamelCase,
  capital: cases.toCapitalCase,
  constant: cases.toConstantCase,
  dot: cases.toDotCase,
  train: cases.toTrainCase,
  no: cases.toNoCase,
  kebab: cases.toKebabCase,
  pascal: cases.toPascalCase,
  pascal_snake: cases.toPascalSnakeCase,
  path: cases.toPathCase,
  sentence: cases.toSentenceCase,
  snake: cases.toSnakeCase,
  mocking: cases.toMockingCase,
} as const;

export const mcpTools: McpTool[] = [
  {
    name: 'convert_case',
    title: 'Convert text case',
    description: 'Convert text between naming conventions (camelCase, snake_case, kebab-case, CONSTANT_CASE, PascalCase, ...). Returns the converted text.',
    keywords: ['case', 'camel', 'snake', 'kebab', 'pascal', 'uppercase', 'lowercase'],
    input: {
      properties: {
        text: { type: 'string', description: 'Text to convert.' },
        to: { type: 'string', description: 'Target case.', enum: Object.keys(converters) },
      },
      required: ['text', 'to'],
    },
    run: ({ text, to }: { text: string; to: keyof typeof converters }) => converters[to](text),
  },
];
