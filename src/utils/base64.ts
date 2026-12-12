// UTF-8 aware Base64 on top of the platform's atob/btoa. Decoding follows the
// lenient rules the tools have always used (formerly via js-base64): '-' and
// '_' are read as '+' and '/', every other character outside the alphabet
// (whitespace, padding) is dropped, and missing padding is tolerated.
const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder('utf-8', { ignoreBOM: true });

function tidyBase64(str: string): string {
  return str
    .replace(/[-_]/g, char => (char === '-' ? '+' : '/'))
    .replace(/[^A-Z0-9+/]/gi, '');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  // Chunked so large inputs don't overflow String.fromCharCode's argument limit.
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function base64ToBytes(str: string): Uint8Array {
  // atob throws when the tidied length leaves a single dangling character.
  return Uint8Array.from(atob(tidyBase64(str)), char => char.charCodeAt(0));
}

export const base64Codec = {
  encode: (str: string): string => bytesToBase64(utf8Encoder.encode(str)),
  decode: (str: string): string => utf8Decoder.decode(base64ToBytes(str)),
  fromBytes: bytesToBase64,
  toBytes: base64ToBytes,
};

export function textToBase64(str: string, { makeUrlSafe = false }: { makeUrlSafe?: boolean } = {}) {
  const encoded = base64Codec.encode(str);
  return makeUrlSafe ? makeUriSafe(encoded) : encoded;
}

export function base64ToText(str: string, { makeUrlSafe = false }: { makeUrlSafe?: boolean } = {}) {
  if (!isValidBase64(str, { makeUrlSafe })) {
    throw new Error('Incorrect base64 string');
  }

  let cleanStr = removePotentialDataAndMimePrefix(str);
  if (makeUrlSafe) {
    cleanStr = unURI(cleanStr);
  }

  try {
    return base64Codec.decode(cleanStr);
  }
  catch {
    throw new Error('Incorrect base64 string');
  }
}

export function removePotentialDataAndMimePrefix(str: string) {
  return str.replace(/^data:.*?;base64,/, '');
}

export function isValidBase64(str: string, { makeUrlSafe = false }: { makeUrlSafe?: boolean } = {}) {
  let cleanStr = removePotentialDataAndMimePrefix(str);
  if (makeUrlSafe) {
    cleanStr = unURI(cleanStr);
  }

  try {
    const reEncodedBase64 = base64Codec.fromBytes(base64Codec.toBytes(cleanStr));
    if (makeUrlSafe) {
      return removePotentialPadding(reEncodedBase64) === cleanStr;
    }
    return reEncodedBase64 === cleanStr.replace(/\s/g, '');
  }
  catch {
    return false;
  }
}

function makeUriSafe(encoded: string) {
  return encoded.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function unURI(encoded: string): string {
  return encoded
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .replace(/[^A-Z0-9+/]/gi, '');
}

function removePotentialPadding(str: string) {
  return str.replace(/=/g, '');
}
