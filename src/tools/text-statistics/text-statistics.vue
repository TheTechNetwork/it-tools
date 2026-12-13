<script setup lang="ts">
import { formatBytes } from '@/utils/convert';
import { getTextStatistics } from './text-statistics.service';

const { t } = useI18n();

const text = ref('');
const statistics = computed(() => getTextStatistics(text.value));
</script>

<template>
  <c-card>
    <c-input-text v-model:value="text" multiline :placeholder="t('tools.text-statistics.placeholder')" rows="5" />

    <div mt-5 flex>
      <n-statistic :label="t('tools.text-statistics.characterCount')" :value="statistics.characters" flex-1 />
      <n-statistic :label="t('tools.text-statistics.wordCount')" :value="statistics.words" flex-1 />
      <n-statistic :label="t('tools.text-statistics.lineCount')" :value="statistics.lines" flex-1 />
      <n-statistic :label="t('tools.text-statistics.byteSize')" :value="formatBytes(statistics.bytes)" flex-1 />
    </div>
  </c-card>
</template>
