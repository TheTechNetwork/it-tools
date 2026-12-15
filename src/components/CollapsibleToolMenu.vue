<script setup lang="ts">
import type { ToolCategory } from '@/tools/tools.types';
import { useStorage } from '@vueuse/core';
import { colord } from 'colord';
import { useThemeVars } from 'naive-ui';
import { RouterLink, useRoute } from 'vue-router';
import { useProgressiveCount } from '@/composable/progressiveCount';
import { useStyleStore } from '@/stores/style.store';

const props = withDefaults(defineProps<{ toolsByCategory?: ToolCategory[] }>(), { toolsByCategory: () => [] });
const { toolsByCategory } = toRefs(props);
const route = useRoute();

const collapsedCategories = useStorage<Record<string, boolean>>(
  'menu-tool-option:collapsed-categories',
  {},
  undefined,
  {
    deep: true,
    serializer: {
      read: v => (v ? JSON.parse(v) : null),
      write: v => JSON.stringify(v),
    },
  },
);

function toggleCategoryCollapse({ name }: { name: string }) {
  collapsedCategories.value[name] = !collapsedCategories.value[name];
}

const categories = computed(() =>
  toolsByCategory.value.map(({ name, components }) => ({
    name,
    isCollapsed: collapsedCategories.value[name],
    tools: components,
  })),
);

// Render the first category now and the rest one per idle slice, so the
// sidebar does not hold up the first paint of the page.
const renderedCategories = useProgressiveCount(() => categories.value.length);
const renderedMenuOptions = computed(() => categories.value.slice(0, renderedCategories.value));

// The items are plain links styled like naive-ui's n-menu, which wrapped every
// tool in several components (tooltip, popover, binder) and made mounting the
// sidebar the slowest part of every page load.
const themeVars = useThemeVars();
const styleStore = useStyleStore();
const selectedBackground = computed(() =>
  colord(themeVars.value.primaryColor).alpha(styleStore.isDarkTheme ? 0.15 : 0.1).toRgbString(),
);
</script>

<template>
  <div v-for="{ name, tools, isCollapsed } of renderedMenuOptions" :key="name" class="menu-category">
    <div
      ml-6px
      mt-12px
      flex
      cursor-pointer
      items-center
      op-60
      role="button"
      tabindex="0"
      :aria-expanded="!isCollapsed"
      @click="toggleCategoryCollapse({ name })"
      @keydown.enter.prevent="toggleCategoryCollapse({ name })"
      @keydown.space.prevent="toggleCategoryCollapse({ name })"
    >
      <span :class="{ 'rotate-0': isCollapsed, 'rotate-90': !isCollapsed }" text-16px lh-1 op-50 transition-transform>
        <icon-mdi-chevron-right />
      </span>

      <span ml-8px text-13px>
        {{ name }}
      </span>
    </div>

    <n-collapse-transition :show="!isCollapsed">
      <div class="menu-wrapper">
        <div class="toggle-bar" aria-hidden="true" @click="toggleCategoryCollapse({ name })" />

        <ul class="menu">
          <li v-for="tool in tools" :key="tool.path" class="menu-item">
            <RouterLink
              :to="tool.path"
              class="menu-item-content"
              :class="{ selected: route.path === tool.path }"
            >
              <span class="menu-item-icon" aria-hidden="true">
                <div class="icon-box">
                  <i class="icon"><component :is="tool.icon" /></i>
                  <span v-if="tool.isNew" class="badge" />
                </div>
              </span>
              <span class="menu-item-label">{{ tool.name }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </n-collapse-transition>
  </div>
</template>

<style scoped lang="less">
.menu-wrapper {
  display: flex;
  flex-direction: row;

  .toggle-bar {
    flex-shrink: 0;
    width: 24px;
    opacity: 0.1;
    transition: opacity ease 0.2s;
    position: relative;
    cursor: pointer;

    &::before {
      width: 2px;
      height: 100%;
      content: ' ';
      background-color: v-bind('themeVars.textColor3');
      border-radius: 2px;
      position: absolute;
      top: 0;
      left: 14px;
    }

    &:hover {
      opacity: 0.5;
    }
  }
}

.menu {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  margin: 0 0 5px;
  padding: 0 0 6px;
  list-style: none;
  font-size: v-bind('themeVars.fontSize');
}

.menu-item {
  height: 32px;
  margin-top: 6px;
}

.menu-item-content {
  position: relative;
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 18px 0 8px;
  line-height: 1.75;
  color: v-bind('themeVars.textColor2');
  text-decoration: none;
  outline: none;
  transition: color 0.3s v-bind('themeVars.cubicBezierEaseInOut');

  &::before {
    content: '';
    position: absolute;
    inset: 0 13px 0 0;
    border-radius: v-bind('themeVars.borderRadius');
    transition: background-color 0.3s v-bind('themeVars.cubicBezierEaseInOut');
  }

  > * {
    z-index: 1;
  }

  &:hover::before,
  &:focus-visible::before {
    background-color: v-bind('themeVars.hoverColor');
  }

  &.selected {
    color: v-bind('themeVars.primaryColor');

    &::before {
      background-color: v-bind('selectedBackground');
    }

    .menu-item-icon {
      color: v-bind('themeVars.primaryColor');
    }
  }
}

.menu-item-icon {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-right: 8px;
  font-size: 20px;
  color: v-bind('themeVars.textColor1');
  transition: color 0.3s v-bind('themeVars.cubicBezierEaseInOut');

  // The same boxes as n-icon inside n-menu, so icons sit where they did.
  .icon-box {
    position: relative;
  }

  .icon {
    position: relative;
    display: inline-block;
    width: 1em;
    height: 1em;
    line-height: 1em;
    text-align: center;
    fill: currentColor;

    :deep(svg) {
      width: 1em;
      height: 1em;
    }
  }

  .badge {
    position: absolute;
    top: 3px;
    left: -6px;
    width: 6px;
    height: 6px;
    border-radius: 10px;
    background-color: v-bind('themeVars.primaryColor');
  }
}

.menu-item-label {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
