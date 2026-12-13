<script setup lang="ts">
import type { Encoding, HashAlgorithm } from './hash-text.service';
import { useQueryParam } from '@/composable/queryParams';
import InputCopyable from '../../components/InputCopyable.vue';
import { hashAlgorithms, hashText } from './hash-text.service';

const { t } = useI18n();

const algoNames = Object.keys(hashAlgorithms) as HashAlgorithm[];
const encoding = useQueryParam<Encoding>({ defaultValue: 'Hex', name: 'encoding' });
const clearText = ref('');
</script>

<template>
  <div>
    <c-card>
      <c-input-text v-model:value="clearText" multiline raw-text :placeholder="t('tools.hash-text.textPlaceholder')" rows="3" autosize autofocus :label="t('tools.hash-text.textLabel')" />

      <n-divider />

      <c-select
        v-model:value="encoding"
        mb-4
        :label="t('tools.hash-text.digestEncoding')"
        :options="[
          {
            label: t('tools.hash-text.encoding.binary'),
            value: 'Bin',
          },
          {
            label: t('tools.hash-text.encoding.hexadecimal'),
            value: 'Hex',
          },
          {
            label: t('tools.hash-text.encoding.base64'),
            value: 'Base64',
          },
          {
            label: t('tools.hash-text.encoding.base64url'),
            value: 'Base64url',
          },
        ]"
      />

      <div v-for="algo in algoNames" :key="algo" style="margin: 5px 0">
        <n-input-group>
          <n-input-group-label style="flex: 0 0 120px">
            {{ algo }}
          </n-input-group-label>
          <InputCopyable :value="hashText({ text: clearText, algorithm: algo, encoding })" readonly />
        </n-input-group>
      </div>
    </c-card>
  </div>
</template>
