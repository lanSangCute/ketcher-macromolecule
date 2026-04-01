<template>
  <div class="editor-layout" :class="layoutClass">
    <!-- Top section -->
    <div v-if="$slots.top" class="layout-top" :class="{ 'layout-top--shortened': shortened }">
      <slot name="top" />
    </div>

    <!-- Main body -->
    <div class="layout-body">
      <!-- Left sidebar -->
      <div v-if="$slots.left" class="layout-left" :class="{ 'layout-left--hidden': hideLeft }">
        <slot name="left" />
      </div>

      <!-- Main content area -->
      <div class="layout-main">
        <slot name="main" />
      </div>

      <!-- Right sidebar -->
      <div v-if="$slots.right" class="layout-right" :class="{ 'layout-right--hidden': hideRight }">
        <slot name="right" />
      </div>
    </div>

    <!-- Bottom section -->
    <div v-if="$slots.bottom" class="layout-bottom">
      <slot name="bottom" />
    </div>

    <!-- Overlay/inside root elements -->
    <div v-if="$slots.overlay" class="layout-overlay">
      <slot name="overlay" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  hideLeft?: boolean
  hideRight?: boolean
  shortened?: boolean
  mode?: string
}

const props = withDefaults(defineProps<Props>(), {
  hideLeft: false,
  hideRight: false,
  shortened: false,
  mode: 'flex',
})

const layoutClass = computed(() => ({
  [`layout--${props.mode}`]: props.mode,
}))
</script>

<style scoped>
.editor-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: var(--layout-bg, #f5f7fa);
  overflow: hidden;
}

.layout-top {
  flex-shrink: 0;
  height: 40px;
  background: white;
  border-bottom: 1px solid #e4e7ed;
  transition: width 0.3s ease;
}

.layout-top--shortened {
  width: calc(100% - 300px);
}

.layout-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.layout-left {
  flex-shrink: 0;
  width: 60px;
  background: white;
  border-right: 1px solid #e4e7ed;
  transition: width 0.3s ease, opacity 0.3s ease;
}

.layout-left--hidden {
  width: 0;
  opacity: 0;
  overflow: hidden;
}

.layout-main {
  flex: 1;
  position: relative;
  overflow: hidden;
  background: white;
}

.layout-right {
  flex-shrink: 0;
  width: 300px;
  background: white;
  border-left: 1px solid #e4e7ed;
  transition: width 0.3s ease, opacity 0.3s ease;
}

.layout-right--hidden {
  width: 0;
  opacity: 0;
  overflow: hidden;
}

.layout-bottom {
  flex-shrink: 0;
  background: white;
  border-top: 1px solid #e4e7ed;
}

.layout-overlay {
  position: absolute;
  pointer-events: none;
}

.layout-overlay > * {
  pointer-events: auto;
}

/* Mode-specific styles */
.layout--sequence .layout-main {
  background: #fafafa;
}

.layout--snake .layout-main {
  background: #f5f7fa;
}
</style>