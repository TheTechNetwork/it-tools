import type { XMLFormatterOptions } from 'xml-formatter';
import convert from '@unabandoned/xml-js';
import xmlFormat from 'xml-formatter';
import { withDefaultOnError } from '@/utils/defaults';

function cleanRawXml(rawXml: string): string {
  return rawXml.trim();
}

export function formatXml(rawXml: string, options?: XMLFormatterOptions): string {
  return withDefaultOnError(() => xmlFormat(cleanRawXml(rawXml), options) ?? '', '');
}

export function isValidXML(rawXml: string): boolean {
  const cleanedRawXml = cleanRawXml(rawXml);

  if (cleanedRawXml === '') {
    return true;
  }

  try {
    // Without indentation: only whether it parses matters here.
    xmlFormat(cleanedRawXml, { indentation: '', lineSeparator: '' });
    // The formatter is lenient (it accepts "<a><b></a>"), so well-formedness is
    // checked with a strict parser as well. Neither reports an element that
    // is still open when the input ends ("<a><b></b>").
    convert.xml2js(cleanedRawXml);
    return true;
  }
  catch {
    return false;
  }
}
