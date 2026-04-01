<template>
  <div
    class="monomer-card"
    :class="{ 'monomer-card--selected': selected }"
    draggable="true"
    @dragstart="$emit('dragstart', $event)"
    @dragend="$emit('dragend')"
    @click="$emit('click')"
  >
    <div class="monomer-symbol">
      {{ symbol }}
    </div>
    <div class="monomer-name">
      {{ name }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { MonomerItem } from '@/types'

interface Props {
  monomer: MonomerItem
  selected?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selected: false,
})

defineEmits<{
  dragstart: [event: DragEvent]
  dragend: []
  click: []
}>()

const symbol = computed(() => {
  return props.monomer.props.aliasHELM || props.monomer.props.naturalAnalogShort || '?'
})

const name = computed(() => {
  return props.monomer.props.MonomerName
})
</script>

<style scoped>
.monomer-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  cursor: grab;
  user-select: none;
  transition: all 0.2s;
}

.monomer-card:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.monomer-card--selected {
  border-color: #409eff;
  background: #ecf5ff;
}

.monomer-card:active {
  cursor: grabbing;
}

.monomer-symbol {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.monomer-name {
  font-size: 10px;
  color: #909399;
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}
</style>