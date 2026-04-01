<template>
  <div
    ref="canvasContainer"
    class="editor-canvas-container"
    @mousedown="handleMouseDown"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
    @wheel="handleWheel"
    @contextmenu.prevent="handleContextMenu"
  >
    <svg
      ref="svgCanvas"
      class="editor-canvas"
      width="100%"
      height="100%"
      :viewBox="viewBox"
    >
      <!-- Definitions -->
      <defs>
        <template v-for="def in Object.values(svgDefs)" :key="def">
          <component :is="def" />
        </template>
      </defs>

      <!-- Main drawing group -->
      <g class="drawn-structures" data-testid="drawn-structures">
        <!-- Monomers will be rendered here -->
        <template v-for="monomer in renderedMonomers" :key="monomer.id">
          <circle
            :cx="monomer.x"
            :cy="monomer.y"
            :r="20"
            :fill="monomer.selected ? '#409eff' : '#fff'"
            :stroke="monomer.selected ? '#409eff' : '#dcdfe6'"
            stroke-width="2"
          />
          <text
            :x="monomer.x"
            :y="monomer.y"
            text-anchor="middle"
            dominant-baseline="middle"
            :fill="monomer.selected ? '#fff' : '#606266'"
            font-size="12"
          >
            {{ monomer.label }}
          </text>
        </template>

        <!-- Bonds will be rendered here -->
        <template v-for="bond in renderedBonds" :key="bond.id">
          <line
            :x1="bond.x1"
            :y1="bond.y1"
            :x2="bond.x2"
            :y2="bond.y2"
            stroke="#606266"
            stroke-width="2"
          />
        </template>
      </g>

      <!-- Selection rectangle -->
      <rect
        v-if="selectionRect"
        :x="selectionRect.x"
        :y="selectionRect.y"
        :width="selectionRect.width"
        :height="selectionRect.height"
        fill="rgba(64, 158, 255, 0.1)"
        stroke="#409eff"
        stroke-width="1"
        stroke-dasharray="5,5"
      />
    </svg>

    <!-- Loading overlay -->
    <div v-if="isLoading" class="canvas-loading">
      <el-spinner :size="40" />
      <p>加载中...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useEditorStore } from '@/stores'
import { ToolName } from '@/types'

interface Props {
  zoom?: number
  mode?: string
}

const props = withDefaults(defineProps<Props>(), {
  zoom: 1,
  mode: 'flex',
})

const emit = defineEmits<{
  'canvas-ready': [canvas: SVGSVGElement]
  'selection-change': [selection: any]
  'zoom-change': [level: number]
}>()

const editorStore = useEditorStore()

// Refs
const canvasContainer = ref<HTMLDivElement | null>(null)
const svgCanvas = ref<SVGSVGElement | null>(null)

// State
const isLoading = ref(false)
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const panOffset = ref({ x: 0, y: 0 })
const selectionRect = ref<{ x: number; y: number; width: number; height: number } | null>(null)

// SVG Definitions (placeholders)
const svgDefs = ref<Record<string, any>>({})

// Rendered elements (placeholder data)
const renderedMonomers = ref<Array<{ id: string; x: number; y: number; label: string; selected: boolean }>>([])
const renderedBonds = ref<Array<{ id: string; x1: number; y1: number; x2: number; y2: number }>>([])

// Computed
const viewBox = computed(() => {
  const x = -panOffset.value.x
  const y = -panOffset.value.y
  const width = (canvasContainer.value?.clientWidth || 800) / props.zoom
  const height = (canvasContainer.value?.clientHeight || 600) / props.zoom
  return `${x} ${y} ${width} ${height}`
})

// Methods
function handleMouseDown(event: MouseEvent) {
  if (editorStore.activeTool === ToolName.hand) {
    isDragging.value = true
    dragStart.value = { x: event.clientX - panOffset.value.x, y: event.clientY - panOffset.value.y }
  } else if (editorStore.activeTool === ToolName.selectRectangle) {
    // Start selection
    const rect = svgCanvas.value?.getBoundingClientRect()
    if (rect) {
      dragStart.value = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      }
    }
  }
}

function handleMouseMove(event: MouseEvent) {
  if (isDragging.value && editorStore.activeTool === ToolName.hand) {
    panOffset.value = {
      x: event.clientX - dragStart.value.x,
      y: event.clientY - dragStart.value.y,
    }
  } else if (editorStore.activeTool === ToolName.selectRectangle && dragStart.value) {
    const rect = svgCanvas.value?.getBoundingClientRect()
    if (rect) {
      const currentX = event.clientX - rect.left
      const currentY = event.clientY - rect.top
      selectionRect.value = {
        x: Math.min(dragStart.value.x, currentX),
        y: Math.min(dragStart.value.y, currentY),
        width: Math.abs(currentX - dragStart.value.x),
        height: Math.abs(currentY - dragStart.value.y),
      }
    }
  }
}

function handleMouseUp(_event: MouseEvent) {
  isDragging.value = false

  if (selectionRect.value) {
    // Process selection
    emit('selection-change', selectionRect.value)
    selectionRect.value = null
  }
}

function handleWheel(event: WheelEvent) {
  event.preventDefault()
  const delta = event.deltaY > 0 ? -0.1 : 0.1
  const newZoom = Math.max(0.2, Math.min(4.0, props.zoom + delta))
  emit('zoom-change', newZoom)
}

function handleContextMenu(event: MouseEvent) {
  // Context menu handling
  console.log('Context menu at:', event.clientX, event.clientY)
}

// Lifecycle
onMounted(() => {
  if (svgCanvas.value) {
    emit('canvas-ready', svgCanvas.value)
  }
})
</script>

<style scoped>
.editor-canvas-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #fff;
  cursor: default;
}

.editor-canvas-container[data-tool="hand"] {
  cursor: grab;
}

.editor-canvas-container[data-tool="hand"]:active {
  cursor: grabbing;
}

.editor-canvas {
  display: block;
}

.canvas-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
</style>