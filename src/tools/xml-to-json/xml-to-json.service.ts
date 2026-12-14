import convert from '@unabandoned/xml-js';

export function convertXmlToJson(rawXml: string): string {
  // xml-js links each open element to its parent with `_parent` and removes the
  // link when the element closes, so a link left over means an unclosed element
  // (and would make JSON.stringify fail with "circular structure").
  return JSON.stringify(convert.xml2js(rawXml, { compact: true }), (key, value) => {
    if (key === '_parent') {
      throw new Error('The XML has an element that is never closed.');
    }
    return value;
  }, 2);
}
