import { stringify as stringifyToml } from 'smol-toml';
import { parse as parseYaml } from 'yaml';

export function parseYamlForToml(rawYaml: string, { maxAliasCount }: { maxAliasCount?: number } = {}): unknown {
  return parseYaml(rawYaml, { maxAliasCount });
}

export function stringifyAsToml(value: unknown): string {
  return [stringifyToml(value as Record<string, unknown>)].flat().join('\n').trim();
}

export function convertYamlToToml(rawYaml: string): string {
  return stringifyAsToml(parseYamlForToml(rawYaml));
}
