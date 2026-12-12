<script setup lang="ts">
import type { EmojiInfo } from './emoji.types';
import emojiKeywords from 'emojilib';
import emojiUnicodeData from 'unicode-emoji-json';
import useDebouncedRef from '@/composable/debouncedref';
import { useFuzzySearch } from '@/composable/fuzzySearch';
import { groupBy } from '@/utils/array';
import { capitalize } from '@/utils/string';
import { escapeUnicode, getEmojiCodePoints } from './emoji-picker.service';

const { t } = useI18n();

const emojis = Object.entries(emojiUnicodeData).map(([emoji, emojiInfo]) => ({
  ...emojiInfo,
  emoji,
  title: capitalize(emojiInfo.name),
  keywords: emojiKeywords[emoji as keyof typeof emojiKeywords],
  codePoints: getEmojiCodePoints({ emoji }),
  unicode: escapeUnicode({ emoji }),
}));

const emojisGroups: { emojiInfos: EmojiInfo[]; group: string }[] = Object.entries(groupBy(emojis, emoji => emoji.group))
  .map(([group, emojiInfos]) => ({ group, emojiInfos }));

const searchQuery = useDebouncedRef('', 500);

const { searchResult } = useFuzzySearch({
  search: searchQuery,
  data: emojis,
  options: {
    keys: ['group', { name: 'name', weight: 3 }, 'keywords', 'unicode', 'codePoints', 'emoji'],
    threshold: 0.3,
    useExtendedSearch: true,
    isCaseSensitive: false,
  },
});
</script>

<template>
  <div mx-auto max-w-2400px important:flex-1>
    <div flex items-center gap-3>
      <c-input-text
        v-model:value="searchQuery"
        :placeholder="t('tools.emoji-picker.searchPlaceholder')"
        mx-auto max-w-600px
      >
        <template #prefix>
          <icon-mdi-search mr-6px color-black op-70 dark:color-white />
        </template>
      </c-input-text>
    </div>

    <div v-if="searchQuery.trim().length > 0">
      <div
        v-if="searchResult.length === 0"
        mt-4
        text-20px
        font-bold
      >
        {{ t('tools.emoji-picker.noResults') }}
      </div>

      <div v-else>
        <div mt-4 text-20px font-bold>
          {{ t('tools.emoji-picker.searchResult') }}
        </div>

        <emoji-grid :emoji-infos="searchResult" />
      </div>
    </div>

    <div
      v-for="{ group, emojiInfos } in emojisGroups"
      v-else
      :key="group"
    >
      <div mt-4 text-20px font-bold>
        {{ group }}
      </div>

      <emoji-grid :emoji-infos="emojiInfos" />
    </div>
  </div>
</template>
