<template>
  <div
    class="monomer-card"
    :class="{ 'monomer-card--selected': selected }"
    :draggable="true"
    @click="$emit('click')"
    @dragstart="handleDragStart"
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

const emit = defineEmits<{
  click: []
  dragstart: [event: DragEvent]
}>()

const symbol = computed(() => {
  return props.monomer.props.aliasHELM || props.monomer.props.naturalAnalogShort || '?'
})

const name = computed(() => {
  return props.monomer.props.MonomerName
})

function handleDragStart(event: DragEvent) {
  // Set drag data for HTML5 drag-and-drop
  if (event.dataTransfer) {
    event.dataTransfer.setData('monomer', JSON.stringify(props.monomer))
    event.dataTransfer.effectAllowed = 'copy'
  }
  emit('dragstart', event)
}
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
  background: #ecf5ff;
  border-color: #409eff;
}

.monomer-card:active {
  cursor: grabbing;
}

.monomer-card--selected {
  background: #409eff;
  border-color: #409eff;
  color: white;
}

.monomer-symbol {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #409eff;
  color: white;
  border-radius: 4px;
  font-weight: bold;
  font-size: 14px;
}

.monomer-name {
  margin-top: 4px;
  font-size: 10px;
  color: #606266;
  text-align: center;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>