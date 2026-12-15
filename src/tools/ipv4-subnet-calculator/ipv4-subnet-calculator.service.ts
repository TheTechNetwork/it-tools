// An IPv4 network in CIDR form. Replaces the `netmask` package: this accepts
// only the usual dotted-decimal form (four numbers from 0 to 255), not the
// legacy octal, hexadecimal and shortened forms ("010.0.0.1", "0x0a.1",
// "10.1") that netmask also parsed, or IPv6. Those forms are a classic source
// of address-validation bugs (netmask's CVE-2021-28918 and CVE-2021-29418).

const DOTTED_DECIMAL = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

function parseIpv4(address: string): number {
  if (!DOTTED_DECIMAL.test(address)) {
    throw new Error(`Invalid IPv4 address: ${address.slice(0, 50)}`);
  }
  return address.split('.').reduce((value, octet) => value * 256 + Number(octet), 0);
}

function formatIpv4(value: number): string {
  return [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join('.');
}

function maskOf(prefixLength: number): number {
  return prefixLength === 0 ? 0 : (0xFFFFFFFF << (32 - prefixLength)) >>> 0;
}

function parsePrefixLength(mask: string): number {
  if (/^(?:3[0-2]|[12]?\d)$/.test(mask)) {
    return Number(mask);
  }
  // A dotted mask, e.g. 255.255.255.0: it must be a contiguous run of ones.
  const value = parseIpv4(mask);
  const prefixLength = Array.from({ length: 33 }, (_, length) => length).find(length => maskOf(length) === value);
  if (prefixLength === undefined) {
    throw new Error(`Invalid network mask: ${mask.slice(0, 50)}`);
  }
  return prefixLength;
}

export class Ipv4Network {
  readonly bitmask: number;
  readonly size: number;
  readonly base: string;
  readonly mask: string;
  readonly hostmask: string;
  readonly first: string;
  readonly last: string;
  // Undefined for /31 and /32, which have no broadcast address.
  readonly broadcast: string | undefined;
  private readonly network: number;

  constructor(cidr: string) {
    const [address, mask = '32', ...rest] = cidr.split('/');
    if (rest.length > 0) {
      throw new Error('Invalid network: more than one "/".');
    }
    this.bitmask = parsePrefixLength(mask);
    const maskValue = maskOf(this.bitmask);
    this.network = (parseIpv4(address) & maskValue) >>> 0;
    this.size = 2 ** (32 - this.bitmask);
    this.base = formatIpv4(this.network);
    this.mask = formatIpv4(maskValue);
    this.hostmask = formatIpv4(~maskValue >>> 0);

    const hasHostRange = this.bitmask <= 30;
    this.first = formatIpv4(hasHostRange ? this.network + 1 : this.network);
    this.last = formatIpv4(this.network + this.size - (hasHostRange ? 2 : 1));
    this.broadcast = hasHostRange ? formatIpv4(this.network + this.size - 1) : undefined;
  }

  // The block `count` blocks away (negative: before), or undefined past the
  // ends of the address space.
  next(count = 1): Ipv4Network | undefined {
    const network = this.network + this.size * count;
    if (network < 0 || network > 0xFFFFFFFF) {
      return undefined;
    }
    return new Ipv4Network(`${formatIpv4(network)}/${this.bitmask}`);
  }

  toString(): string {
    return `${this.base}/${this.bitmask}`;
  }
}

export function getNetworkInfo(address: string): Ipv4Network {
  return new Ipv4Network(address.trim());
}

export function getNetworkMaskInBinary({ bitmask }: { bitmask: number }): string {
  return ('1'.repeat(bitmask) + '0'.repeat(32 - bitmask)).match(/.{8}/g)?.join('.') ?? '';
}
