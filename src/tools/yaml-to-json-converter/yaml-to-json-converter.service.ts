import { parse as parseYaml } from 'yaml';

export const YAML_TO_JSON_INDENT = 3;

export function parseYamlDocument(rawYaml: string, { maxAliasCount }: { maxAliasCount?: number } = {}): unknown {
  return parseYaml(rawYaml, { merge: true, maxAliasCount });
}

export function convertYamlToJson(rawYaml: string, options: { maxAliasCount?: number } = {}): string {
  const obj = parseYamlDocument(rawYaml, options);
  return obj ? JSON.stringify(obj, null, YAML_TO_JSON_INDENT) : '';
}
