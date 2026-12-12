import type { FormatOptionsWithLanguage } from 'sql-formatter';
import type { McpTool } from '@/mcp/mcp.types';
import { formatSql } from './sql-prettify.service';

const dialects = ['sql', 'bigquery', 'db2', 'hive', 'mariadb', 'mysql', 'n1ql', 'plsql', 'postgresql', 'redshift', 'spark', 'sqlite', 'tsql'];

export const mcpTools: McpTool[] = [
  {
    name: 'format_sql',
    title: 'Format SQL',
    description: 'Pretty-print SQL: one clause per line, consistent indentation and keyword case. Formatting only - the query is not validated or executed.',
    keywords: ['sql', 'format', 'prettify', 'beautify', 'query', 'indent'],
    input: {
      properties: {
        sql: { type: 'string', description: 'SQL text.', maxLength: 20_000 },
        dialect: { type: 'string', description: 'SQL dialect; "sql" is standard SQL.', enum: dialects, default: 'sql' },
        keywordCase: { type: 'string', description: 'Case applied to keywords.', enum: ['upper', 'lower', 'preserve'], default: 'upper' },
        indentStyle: { type: 'string', description: 'Indentation style.', enum: ['standard', 'tabularLeft', 'tabularRight'], default: 'standard' },
      },
      required: ['sql'],
    },
    run: ({ sql, dialect, keywordCase, indentStyle }: { sql: string } & Record<'dialect' | 'keywordCase' | 'indentStyle', string>) =>
      formatSql(sql, { language: dialect, keywordCase, indentStyle } as FormatOptionsWithLanguage),
  },
];
