<script setup lang="ts">
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { drawAsciiArtText, asciiArtFonts as fonts } from './ascii-text-drawer.service';

const { t } = useI18n();

const input = ref('Ascii ART');
// Debounce only the (potentially CDN-fetching) figlet render, not the input
// binding itself, so typed characters stay responsive while rapid typing no
// longer triggers a render + font fetch on every keystroke.
const debouncedInput = refDebounced(input, 250);
const font = useStorage('ascii-text-drawer:font', 'Standard');
const width = useStorage('ascii-text-drawer:width', 80);
const output = ref('');
const errored = ref(false);
const processing = ref(false);

watchEffect(async () => {
  processing.value = true;
  try {
    output.value = await drawAsciiArtText({
      text: debouncedInput.value,
      font: font.value,
      width: width.value,
    });
    errored.value = false;
  }
  catch {
    errored.value = true;
  }
  processing.value = false;
});
</script>

<template>
  <c-card style="max-width: 600px;">
    <c-input-text
      v-model:value="input"
      :label="t('tools.ascii-text-drawer.textLabel')"
      :placeholder="t('tools.ascii-text-drawer.textPlaceholder')"
      raw-text
      multiline
      rows="4"
    />

    <n-divider />

    <n-grid cols="4" x-gap="12" w-full>
      <n-gi span="2">
        <c-select
          v-model:value="font"
          label-position="top"
          :label="t('tools.ascii-text-drawer.fontLabel')"
          :options="fonts"
          :searchable="true"
          :placeholder="t('tools.ascii-text-drawer.fontPlaceholder')"
        />
      </n-gi>
      <n-gi span="2">
        <n-form-item :label="t('tools.ascii-text-drawer.widthLabel')" label-placement="top" label-width="100" :show-feedback="false">
          <n-input-number v-model:value="width" min="0" max="10000" w-full :placeholder="t('tools.ascii-text-drawer.widthPlaceholder')" />
        </n-form-item>
      </n-gi>
    </n-grid>

    <n-divider />

    <div v-if="processing" flex items-center justify-center>
      <n-spin size="medium" />
      <span class="ml-2">{{ t('tools.ascii-text-drawer.loadingFont') }}</span>
    </div>

    <c-alert v-if="errored" mt-1 text-center type="warning">
      {{ t('tools.ascii-text-drawer.errorMessage') }}
    </c-alert>

    <n-form-item v-if="!processing && !errored" :label="t('tools.ascii-text-drawer.outputLabel')">
      <TextareaCopyable
        :value="output"
        mb-1 mt-1
        copy-placement="outside"
      />
    </n-form-item>
  </c-card>
</template>
