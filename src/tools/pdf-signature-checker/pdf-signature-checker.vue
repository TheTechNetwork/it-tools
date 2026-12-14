<script setup lang="ts">
import type { SignatureInfo } from './pdf-signature-checker.types';
import verifyPDF from 'pdf-signature-reader';
import { formatBytes } from '@/utils/convert';
import PdfSignatureDetails from './components/pdf-signature-details.vue';
import { getSignatureProblems } from './pdf-signature-checker.status';

const { t } = useI18n();

const signatures = ref<SignatureInfo[]>([]);
const status = ref<'idle' | 'parsed' | 'error' | 'loading'>('idle');
const file = ref<File | null>(null);

async function onVerifyClicked(uploadedFile: File) {
  // Clear the previous verdict before the read, so it never shows under the
  // new file's name while the read is pending.
  file.value = uploadedFile;
  signatures.value = [];
  status.value = 'loading';
  const fileBuffer = await uploadedFile.arrayBuffer();

  // Another file was chosen while this one was being read: its verdict wins.
  if (file.value !== uploadedFile) {
    return;
  }

  try {
    // On a parse failure the reader returns { verified: false, message } without signatures.
    const { signatures: parsedSignatures } = verifyPDF(fileBuffer);
    signatures.value = parsedSignatures ?? [];
    status.value = parsedSignatures ? 'parsed' : 'error';
  }
  catch {
    signatures.value = [];
    status.value = 'error';
  }
}
</script>

<template>
  <div style="flex: 0 0 100%">
    <div mx-auto max-w-600px>
      <c-file-upload :title="t('tools.pdf-signature-checker.dragDrop')" accept=".pdf" @file-upload="onVerifyClicked" />

      <c-card v-if="file" mt-4 flex gap-2>
        <div font-bold>
          {{ file.name }}
        </div>

        <div>
          {{ formatBytes(file.size) }}
        </div>
      </c-card>

      <div v-if="status === 'error'">
        <c-alert mt-4>
          {{ t('tools.pdf-signature-checker.noSignatures') }}
        </c-alert>
      </div>
    </div>
  </div>

  <div v-if="status === 'parsed' && signatures.length" style="flex: 0 0 100%" mt-5 flex flex-col gap-4>
    <div v-for="(signature, index) of signatures" :key="index">
      <div mb-2 font-bold>
        {{ t('tools.pdf-signature-checker.signatureCertificates', { number: index + 1 }) }}
      </div>

      <n-alert v-if="getSignatureProblems(signature).length" type="error" mb-2 data-test-id="signature-problems">
        <div v-for="problem of getSignatureProblems(signature)" :key="problem">
          {{ t(`tools.pdf-signature-checker.status.${problem}`) }}
        </div>
      </n-alert>
      <n-alert v-else type="success" mb-2 data-test-id="signature-verified">
        {{ t('tools.pdf-signature-checker.status.verified') }}
      </n-alert>

      <PdfSignatureDetails :signature="signature" />
    </div>
  </div>
</template>
