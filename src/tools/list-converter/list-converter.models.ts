import type { ConvertOptions } from './list-converter.types';
import { byOrder } from '@/utils/array';

export function convert(list: string, options: ConvertOptions): string {
  const lineBreak = options.keepLineBreaks ? '\n' : '';

  let parts = (options.lowerCase ? list.toLowerCase() : list).split('\n');

  if (options.removeDuplicates) {
    parts = [...new Set(parts)];
  }
  if (options.reverseList) {
    parts.reverse();
  }
  if (options.sortList !== null) {
    parts.sort(byOrder({ order: options.sortList }));
  }

  const text = parts
    .map(part => (options.trimItems ? part.trim() : part))
    .filter(part => part !== '')
    .map(part => options.itemPrefix + part + options.itemSuffix)
    .join(options.separator + lineBreak);

  return [options.listPrefix, text, options.listSuffix].join(lineBreak);
}
