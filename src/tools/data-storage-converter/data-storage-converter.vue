<script setup lang="ts">
import { convertDataSize, DATA_UNITS } from './data-storage-converter.service';

const { t } = useI18n();

const unitOptions = DATA_UNITS.map(({ key, label }) => ({ label, value: key }));

const inputValue = ref(1);
const fromUnit = ref('megabyte');
const toUnit = ref('mebibyte');

const result = computed(() => {
  const converted = convertDataSize({ value: inputValue.value, from: fromUnit.value, to: toUnit.value });
  // Trim trailing zeros while keeping precision for very small/large results.
  return Number.parseFloat(converted.toPrecision(15)).toString();
});

function swap() {
  [fromUnit.value, toUnit.value] = [toUnit.value, fromUnit.value];
}
</script>

<template>
  <c-card>
    <div flex flex-col gap-3>
      <n-form-item :label="t('tools.data-storage-converter.valueToConvert')" :show-feedback="false">
        <n-input-number :value="inputValue" w-full :min="0" @update:value="(v) => (inputValue = v ?? inputValue)" />
      </n-form-item>

      <div flex flex-wrap items-end gap-3>
        <c-select
          v-model:value="fromUnit"
          :label="t('tools.data-storage-converter.from')"
          :options="unitOptions"

          searchable flex-1
        />

        <c-button circle mb-1 @click="swap">
          ⇄
        </c-button>

        <c-select
          v-model:value="toUnit"
          :label="t('tools.data-storage-converter.to')"
          :options="unitOptions"

          searchable flex-1
        />
      </div>

      <c-input-text
        :label="t('tools.data-storage-converter.result')"
        :value="result"
        readonly
        monospace
        mt-2
      />
    </div>
  </c-card>
</template>
