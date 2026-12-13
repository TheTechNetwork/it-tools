<script setup lang="ts">
import type { Colord } from 'colord';
import { colord } from 'colord';
import { buildColorFormat } from './color-converter.models';
import { colorFormatters } from './color-converter.service';

const { t } = useI18n();

const formats = {
  picker: buildColorFormat({
    label: t('tools.color-converter.colorPicker'),
    format: colorFormatters.hex,
    type: 'color-picker',
  }),
  hex: buildColorFormat({
    label: 'hex',
    format: colorFormatters.hex,
    placeholder: t('tools.color-converter.hexPlaceholder'),
  }),
  rgb: buildColorFormat({
    label: 'rgb',
    format: colorFormatters.rgb,
    placeholder: t('tools.color-converter.rgbPlaceholder'),
  }),
  hsl: buildColorFormat({
    label: 'hsl',
    format: colorFormatters.hsl,
    placeholder: t('tools.color-converter.hslPlaceholder'),
  }),
  hwb: buildColorFormat({
    label: 'hwb',
    format: colorFormatters.hwb,
    placeholder: t('tools.color-converter.hwbPlaceholder'),
  }),
  lch: buildColorFormat({
    label: 'lch',
    format: colorFormatters.lch,
    placeholder: t('tools.color-converter.lchPlaceholder'),
  }),
  cmyk: buildColorFormat({
    label: 'cmyk',
    format: colorFormatters.cmyk,
    placeholder: t('tools.color-converter.cmykPlaceholder'),
  }),
  name: buildColorFormat({
    label: t('tools.color-converter.name'),
    format: (v: Colord) => colorFormatters.name(v) ?? t('tools.color-converter.unknown'),
    placeholder: t('tools.color-converter.namePlaceholder'),
  }),
};

updateColorValue(colord('#1ea54c'));

function updateColorValue(value: Colord | undefined, omitLabel?: string) {
  if (value === undefined) {
    return;
  }

  if (!value.isValid()) {
    return;
  }

  for (const [key, { value: valueRef, format }] of Object.entries(formats)) {
    if (key !== omitLabel) {
      valueRef.value = format(value);
    }
  }
}
</script>

<template>
  <c-card>
    <template v-for="({ label, parse, placeholder, validation, type }, key) in formats" :key="key">
      <input-copyable
        v-if="type === 'text'"
        v-model:value="formats[key].value.value"
        :test-id="`input-${key}`"
        :label="`${label}:`"
        label-position="left"
        label-width="100px"
        label-align="right"
        :placeholder="placeholder"
        :validation="validation"
        raw-text
        clearable
        mt-2
        @update:value="(v:string) => updateColorValue(parse(v), key)"
      />

      <n-form-item v-else-if="type === 'color-picker'" :label="`${label}:`" label-width="100" label-placement="left" :show-feedback="false">
        <n-color-picker
          v-model:value="formats[key].value.value"
          placement="bottom-end"
          @update:value="(v:string) => updateColorValue(parse(v), key)"
        />
      </n-form-item>
    </template>
  </c-card>
</template>
