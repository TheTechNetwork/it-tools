<script setup lang="ts">
import type { DateFormat } from './date-time-converter.types';
import { isDate, isValid } from 'date-fns';
import { useValidation } from '@/composable/validation';
import { withDefaultOnError } from '@/utils/defaults';
import { dateFormats } from './date-time-converter.service';

const { t } = useI18n();

const inputDate = ref('');

const formats = computed<DateFormat[]>(() => dateFormats.map(format => ({
  ...format,
  name: t(`tools.date-converter.formats.${format.key}`),
})));

const formatIndex = ref(6);
const now = useNow();

const normalizedDate = computed(() => {
  if (!inputDate.value) {
    return now.value;
  }

  const format = formats.value[formatIndex.value];
  if (!format) {
    return undefined;
  }

  const { toDate } = format;

  try {
    return toDate(inputDate.value);
  }
  catch {
    return undefined;
  }
});

function onDateInputChanged(value: string) {
  const matchingIndex = formats.value.findIndex(({ formatMatcher }) => formatMatcher(value));
  if (matchingIndex !== -1) {
    formatIndex.value = matchingIndex;
  }
}

const validation = useValidation({
  source: inputDate,
  watch: [formatIndex],
  rules: [
    {
      message: t('tools.date-converter.invalidDate'),
      validator: (value: string) =>
        withDefaultOnError(() => {
          if (value === '') {
            return true;
          }

          const format = formats.value[formatIndex.value];
          if (!format) {
            return false;
          }

          const maybeDate = format.toDate(value);
          return isDate(maybeDate) && isValid(maybeDate);
        }, false),
    },
  ],
});

function formatDateUsingFormatter(formatter: (date: Date) => string, date?: Date) {
  if (!date || !validation.isValid) {
    return '';
  }

  return withDefaultOnError(() => formatter(date), '');
}
</script>

<template>
  <div>
    <div flex gap-2>
      <c-input-text
        v-model:value="inputDate"
        autofocus
        :placeholder="t('tools.date-converter.inputPlaceholder')"
        clearable
        test-id="date-time-converter-input"
        :validation="validation"
        @update:value="onDateInputChanged"
      />

      <c-select
        v-model:value="formatIndex"
        style="flex: 0 0 170px"
        :options="formats.map(({ name }, i) => ({ label: name, value: i }))"
        data-test-id="date-time-converter-format-select"
      />
    </div>

    <n-divider />

    <input-copyable
      v-for="{ name, fromDate } in formats"
      :key="name"
      :label="name"
      label-width="150px"
      label-position="left"
      label-align="right"
      :value="formatDateUsingFormatter(fromDate, normalizedDate)"
      :placeholder="t('tools.date-converter.invalidDatePlaceholder')"
      :test-id="name"
      readonly
      mt-2
    />
  </div>
</template>
