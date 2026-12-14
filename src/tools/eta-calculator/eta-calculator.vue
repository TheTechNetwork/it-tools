<script setup lang="ts">
// Duplicate issue with sub directory

import { formatRelative } from 'date-fns';

import { enGB } from 'date-fns/locale';

import { computeEta, formatMsDuration } from './eta-calculator.service';

const { t } = useI18n();

const timeSpanUnitOptions = computed(() => [
  { label: t('tools.eta-calculator.units.milliseconds'), value: 1 },
  { label: t('tools.eta-calculator.units.seconds'), value: 1000 },
  { label: t('tools.eta-calculator.units.minutes'), value: 1000 * 60 },
  { label: t('tools.eta-calculator.units.hours'), value: 1000 * 60 * 60 },
  { label: t('tools.eta-calculator.units.days'), value: 1000 * 60 * 60 * 24 },
]);

const unitCount = ref(3 * 62);
const unitPerTimeSpan = ref(3);
const timeSpan = ref(5);
const timeSpanUnitMultiplier = ref(60000);
const startedAt = ref(Date.now());

const eta = computed(() => computeEta({
  unitCount: unitCount.value,
  unitsPerTimeSpan: unitPerTimeSpan.value,
  timeSpanMs: timeSpan.value * timeSpanUnitMultiplier.value,
  startedAt: startedAt.value,
}));
const durationMs = computed(() => eta.value.durationMs);
const endAt = computed(() => formatRelative(eta.value.endAt, Date.now(), { locale: enGB }));
</script>

<template>
  <div>
    <div text-justify op-70>
      {{ t('tools.eta-calculator.example') }}
    </div>
    <n-divider />
    <div flex gap-2>
      <n-form-item :label="t('tools.eta-calculator.amountToConsume')" flex-1>
        <n-input-number :value="unitCount" :min="1" @update:value="(v) => (unitCount = v ?? unitCount)" />
      </n-form-item>
      <n-form-item :label="t('tools.eta-calculator.consumptionStartedAt')" flex-1>
        <n-date-picker v-model:value="startedAt" type="datetime" />
      </n-form-item>
    </div>

    <p>{{ t('tools.eta-calculator.amountConsumedByTimeSpan') }}</p>
    <div flex flex-col items-baseline gap-y-2 md:flex-row>
      <n-input-number :value="unitPerTimeSpan" :min="1" @update:value="(v) => (unitPerTimeSpan = v ?? unitPerTimeSpan)" />
      <div flex items-baseline gap-2>
        <span ml-2>{{ t('tools.eta-calculator.in') }}</span>
        <n-input-number :value="timeSpan" min-w-130px :min="1" @update:value="(v) => (timeSpan = v ?? timeSpan)" />
        <c-select
          v-model:value="timeSpanUnitMultiplier"
          min-w-130px
          :options="timeSpanUnitOptions"
        />
      </div>
    </div>

    <n-divider />
    <c-card mb-2>
      <n-statistic :label="t('tools.eta-calculator.totalDuration')">
        {{ formatMsDuration(durationMs) }}
      </n-statistic>
    </c-card>
    <c-card>
      <n-statistic :label="t('tools.eta-calculator.itWillEnd')">
        {{ endAt }}
      </n-statistic>
    </c-card>
  </div>
</template>

<style lang="less" scoped>
.n-input-number,
.n-date-picker {
  width: 100%;
}
</style>
