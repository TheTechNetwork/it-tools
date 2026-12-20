<script setup lang="ts">
import type { Component } from 'vue';
import { useThemeVars } from 'naive-ui';
import MemoEn from './git-memo.content.md';

// English ships with the page; every translation is its own lazy chunk,
// fetched only when the app is in that language.
const translatedMemos = import.meta.glob<{ default: Component }>('./git-memo.content.*.md');
const memosByLocale = new Map<string, Component>();

const { locale } = useI18n();
const themeVars = useThemeVars();

const Memo = computed(() => {
  const load = translatedMemos[`./git-memo.content.${locale.value}.md`];
  if (!load) {
    return MemoEn;
  }

  if (!memosByLocale.has(locale.value)) {
    memosByLocale.set(locale.value, defineAsyncComponent(() => load().then(module => module.default)));
  }

  return memosByLocale.get(locale.value)!;
});
</script>

<template>
  <div>
    <component :is="Memo" />
  </div>
</template>

<style lang="less" scoped>
::v-deep(pre) {
  margin: 0;
  padding: 15px 22px;
  background-color: v-bind('themeVars.cardColor');
  border-radius: 4px;
  overflow: auto;
}
</style>
