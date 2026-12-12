import _ from 'lodash';

export type UlidFormat = 'raw' | 'json';

// ULID spec (https://github.com/ulid/spec): 48-bit millisecond timestamp then
// 80 bits of randomness, Crockford base32, 26 characters. Implemented here
// instead of depending on the `ulid` package: the spec is frozen and the whole
// algorithm is the two loops below.
const CROCKFORD_BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const TIME_LENGTH = 10;
const RANDOM_LENGTH = 16;
const MAX_TIME = 2 ** 48 - 1;

export function encodeUlidTime(time: number): string {
  if (!Number.isInteger(time) || time < 0 || time > MAX_TIME) {
    throw new RangeError(`ULID time must be an integer between 0 and ${MAX_TIME}`);
  }

  let encoded = '';
  let remaining = time;
  for (let i = 0; i < TIME_LENGTH; i++) {
    const mod = remaining % 32;
    encoded = CROCKFORD_BASE32[mod] + encoded;
    remaining = (remaining - mod) / 32;
  }

  return encoded;
}

function encodeUlidRandom(): string {
  // 256 is a multiple of 32, so masking each byte to 5 bits stays uniform.
  const bytes = crypto.getRandomValues(new Uint8Array(RANDOM_LENGTH));

  return Array.from(bytes, byte => CROCKFORD_BASE32[byte & 31]).join('');
}

export function ulid(time: number = Date.now()): string {
  return encodeUlidTime(time) + encodeUlidRandom();
}

export function generateUlids({ amount = 1, format = 'raw' }: { amount?: number; format?: UlidFormat } = {}): string {
  const ids = _.times(amount, () => ulid());

  if (format === 'json') {
    return JSON.stringify(ids, null, 2);
  }

  return ids.join('\n');
}
