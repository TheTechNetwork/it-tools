<script setup lang="ts">
import { useHead } from '@unhead/vue';
import { isWebMcpSupported, webMcpEnabled } from '@/ai/use-webmcp';
import { config } from '@/config';

useHead({ title: 'About - IT Tools' });

const webMcpSupported = isWebMcpSupported();
</script>

<template>
  <c-markdown :markdown="$t('about.content')" mx-auto mt-50px max-w-600px />

  <c-card :title="$t('about.aiAgents.title')" mx-auto mt-5 max-w-600px data-test-id="ai-agents">
    <n-form-item :label="$t('about.aiAgents.toggle')" label-placement="left" :show-feedback="false">
      <n-switch v-model:value="webMcpEnabled" data-test-id="webmcp-toggle" />
    </n-form-item>
    <p>{{ $t('about.aiAgents.description') }}</p>
    <p v-if="!webMcpSupported" op-70>
      {{ $t('about.aiAgents.unsupported') }}
    </p>
    <p>{{ $t('about.aiAgents.local') }}</p>
  </c-card>

  <c-card v-if="config.visits" :title="$t('about.visits.title')" mx-auto mt-5 max-w-600px data-test-id="visit-counts">
    <p>{{ $t('about.visits.description') }}</p>
    <p>{{ $t('about.visits.never') }}</p>
  </c-card>
</template>
