export function getStringSizeInBytes(text: string) {
  return new TextEncoder().encode(text).buffer.byteLength;
}

export function getTextStatistics(text: string) {
  return {
    characters: text.length,
    words: text === '' ? 0 : text.split(/\s+/).length,
    lines: text === '' ? 0 : text.split(/\r\n|\r|\n/).length,
    bytes: getStringSizeInBytes(text),
  };
}
