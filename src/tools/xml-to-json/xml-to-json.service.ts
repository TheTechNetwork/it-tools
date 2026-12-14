import convert from '@unabandoned/xml-js';

// xml-js links each open element to its parent with `_parent` and removes the
// link when the element closes, so a link left over means an unclosed element
// (and would make the tree circular). The walk is iterative and never follows
// `_parent`, so it ends on any input.
function assertAllElementsClosed(value: unknown): void {
  const stack: unknown[] = [value];
  while (stack.length > 0) {
    const node = stack.pop();
    if (node === null || typeof node !== 'object') {
      continue;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key === '_parent') {
        throw new Error('The XML has an element that is never closed.');
      }
      stack.push(child);
    }
  }
}

export function parseXml(rawXml: string): unknown {
  const value = convert.xml2js(rawXml, { compact: true });
  assertAllElementsClosed(value);
  return value;
}

export function convertXmlToJson(rawXml: string): string {
  return JSON.stringify(parseXml(rawXml), null, 2);
}
