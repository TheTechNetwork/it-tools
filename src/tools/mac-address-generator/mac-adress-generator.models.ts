export function splitPrefix(prefix: string): string[] {
  const base = prefix.match(/[^0-9a-f]/i) === null ? prefix.match(/.{1,2}/g) ?? [] : prefix.split(/[^0-9a-f]/i);

  return base.filter(Boolean).map(byte => byte.padStart(2, '0'));
}

export function generateRandomMacAddress({ prefix: rawPrefix = '', separator = ':', getRandomByte = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0') }: { prefix?: string; separator?: string; getRandomByte?: () => string } = {}) {
  const prefix = splitPrefix(rawPrefix);

  const randomBytes = Array.from({ length: Math.max(6 - prefix.length, 0) }, () => getRandomByte());
  const bytes = [...prefix, ...randomBytes];

  return bytes.join(separator);
}
