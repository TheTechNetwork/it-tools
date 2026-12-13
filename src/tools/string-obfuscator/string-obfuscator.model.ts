import type { MaybeRef } from 'vue';
import { get } from '@vueuse/core';
import { computed } from 'vue';
import { obfuscateString } from './string-obfuscator.service';

export { obfuscateString };

export function useObfuscateString(
  str: MaybeRef<string>,
  config: { replacementChar?: MaybeRef<string>; keepFirst?: MaybeRef<number>; keepLast?: MaybeRef<number>; keepSpace?: MaybeRef<boolean> } = {},

) {
  return computed(() => obfuscateString(
    get(str),
    {
      replacementChar: get(config.replacementChar),
      keepFirst: get(config.keepFirst),
      keepLast: get(config.keepLast),
      keepSpace: get(config.keepSpace),
    },
  ));
}
