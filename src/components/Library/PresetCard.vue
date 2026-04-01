<template>
  <div class="preset-card" @click="$emit('click')">
    <span class="preset-symbol">{{ preset.name }}</span>
  </div>
</template>

<script setup lang="ts">
import type { RNAPreset } from '@/types'

interface Props {
  preset: RNAPreset
}

defineProps<Props>()

defineEmits<{
  click: []
}>()
</script>

<style scoped>
.preset-card {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}

.preset-card:hover {
  transform: scale(1.1);
}

.preset-symbol {
  color: white;
  font-weight: 600;
  font-size: 16px;
}
</style>