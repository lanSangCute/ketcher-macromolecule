<template>
  <div
    ref="canvasContainer"
    class="editor-canvas-container"
    @mousedown="handleMouseDown"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
    @wheel="handleWheel"
    @contextmenu.prevent="handleContextMenu"
    @dragover.prevent="handleDragOver"
    @drop.prevent="handleDrop"
  >
    <!-- Rulers -->
    <div v-if="showRulers" class="ruler-container">
      <div class="horizontal-ruler-spacer"></div>
      <div class="vertical-ruler-spacer"></div>
    </div>

    <!-- SVG Canvas -->
    <svg
      ref="svgCanvas"
      class="editor-canvas"
      width="100%"
      height="100%"
      :viewBox="viewBox"
    >
      <!-- Definitions - will be populated by SvgCanvas -->
      <defs ref="defsElement"></defs>

      <!-- Ruler layer -->
      <g v-if="showRulers" class="ruler-layer">
        <rect
          x="0"
          y="0"
          width="100%"
          height="20"
          fill="#f5f5f5"
          stroke="#ddd"
          class="horizontal-ruler-bg"
        />
        <rect
          x="0"
          y="20"
          width="20"
          height="100%"
          fill="#f5f5f5"
          stroke="#ddd"
          class="vertical-ruler-bg"
        />
      </g>

      <!-- Main drawing group - content rendered by D3 -->
      <g
        ref="drawnStructures"
        class="drawn-structures"
        data-testid="drawn-structures"
      ></g>
    </svg>

    <!-- Zoom controls overlay -->
    <div class="zoom-controls">
      <button
        class="zoom-btn"
        @click="zoomIn"
        title="Zoom In"
      >
        +
      </button>
      <span class="zoom-level">{{ Math.round(zoomLevel * 100) }}%</span>
      <button
        class="zoom-btn"
        @click="zoomOut"
        title="Zoom Out"
      >
        −
      </button>
      <button
        class="zoom-btn"
        @click="resetZoom"
        title="Reset Zoom"
      >
        ⟲
      </button>
    </div>

    <!-- Loading overlay -->
    <div v-if="isLoading" class="canvas-loading">
      <el-spinner :size="40" />
      <p>加载中...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useEditorStore } from '@/stores'
import { ToolName } from '@/types'
import {
  SvgCanvas,
  ZoomPan,
  Ruler,
  RendererManager,
  DEFAULT_RENDER_THEME,
} from '@/renderers'

interface Props {
  zoom?: number
  mode?: string
  showRulers?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  zoom: 1,
  mode: 'flex',
  showRulers: true,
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
const defsElement = ref<SVGDefsElement | null>(null)
const drawnStructures = ref<SVGGElement | null>(null)

// State
const isLoading = ref(false)
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const selectionRect = ref<{ x: number; y: number; width: number; height: number } | null>(null)

// Zoom level
const zoomLevel = ref(props.zoom)

// Canvas management
let svgCanvasManager: SvgCanvas | null = null
let zoomPan: ZoomPan | null = null
let ruler: Ruler | null = null
let rendererManager: RendererManager | null = null

// Computed
const viewBox = computed(() => {
  const width = canvasContainer.value?.clientWidth || 800
  const height = canvasContainer.value?.clientHeight || 600
  return `0 0 ${width} ${height}`
})

// Methods
function handleMouseDown(event: MouseEvent) {
  // Handle monomer placement
  if (editorStore.activeTool === ToolName.monomer && editorStore.selectedMonomer) {
    const rect = svgCanvas.value?.getBoundingClientRect()
    if (rect) {
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      placeMonomer(x, y)
    }
    return
  }

  if (editorStore.activeTool === ToolName.hand) {
    isDragging.value = true
    dragStart.value = { x: event.clientX, y: event.clientY }
    canvasContainer.value?.style.setProperty('cursor', 'grabbing')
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
    const dx = event.clientX - dragStart.value.x
    const dy = event.clientY - dragStart.value.y
    dragStart.value = { x: event.clientX, y: event.clientY }

    if (zoomPan) {
      zoomPan.panBy(dx, dy)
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

// Place monomer on canvas
function placeMonomer(x: number, y: number) {
  const monomer = editorStore.selectedMonomer
  if (!monomer) return

  console.log('Placing monomer:', monomer, 'at', x, y)

  // Convert screen coordinates to canvas coordinates
  const canvasX = x / zoomLevel.value
  const canvasY = y / zoomLevel.value

  // Create SVG element for the monomer
  if (svgCanvas.value && drawnStructures.value) {
    const monomerGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    monomerGroup.setAttribute('transform', `translate(${canvasX}, ${canvasY})`)

    // Create a simple rectangle to represent the monomer (placeholder)
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    rect.setAttribute('x', '-15')
    rect.setAttribute('y', '-15')
    rect.setAttribute('width', '30')
    rect.setAttribute('height', '30')
    rect.setAttribute('fill', monomer.color || '#4CAF50')
    rect.setAttribute('stroke', '#2E7D32')
    rect.setAttribute('stroke-width', '2')
    rect.setAttribute('rx', '5')

    // Add text label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    text.setAttribute('text-anchor', 'middle')
    text.setAttribute('dominant-baseline', 'middle')
    text.setAttribute('fill', 'white')
    text.setAttribute('font-size', '14')
    text.setAttribute('font-weight', 'bold')
    text.textContent = monomer.label || monomer.symbol || 'M'

    monomerGroup.appendChild(rect)
    monomerGroup.appendChild(text)
    drawnStructures.value.appendChild(monomerGroup)

    // Clear selection after placement
    editorStore.setSelectedMonomer(null)
    console.log('Monomer placed successfully!')
  }
}

function handleMouseUp(_event: MouseEvent) {
  isDragging.value = false
  canvasContainer.value?.style.setProperty('cursor', 'default')

  if (selectionRect.value) {
    // Process selection
    emit('selection-change', selectionRect.value)
    selectionRect.value = null
  }
}

function handleDragOver(event: DragEvent) {
  // Allow drop by preventing default
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

function handleDrop(event: DragEvent) {
  const data = event.dataTransfer?.getData('monomer')
  
  // 🎯 Use window.ketcherEditor instead of undefined editor.value
  const editorInstance = (window as any).ketcherEditor
  if (!data || !editorInstance) {
    console.warn('Drop failed: no data or editor instance not ready')
    return
  }

  try {
    const monomerData = JSON.parse(data)
    
    // Try to find the monomer in editor's library first
    const libraryMonomer = editorInstance.monomersLibrary.find(
      (m: any) => m.id === monomerData.id
    )
    const monomerToUse = libraryMonomer || monomerData

    // Get drop position relative to canvas (screen coordinates)
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    let x = event.clientX - rect.left
    let y = event.clientY - rect.top

    // 🎯 Key fix: Convert screen coordinates to canvas coordinates
    // Using ketcher's ZoomTool transform (like ketcher-react does)
    if (editorInstance.zoomTool?.zoomTransform) {
      const transform = editorInstance.zoomTool.zoomTransform
      // Apply offset for the drag point and invert the transformation
      const adjustedX = x + transform.k * 15
      const adjustedY = y + transform.k * 15
      ;[x, y] = transform.invert([adjustedX, adjustedY])
    } else {
      // Fallback: divide by zoom level
      x = x / zoomLevel.value
      y = y / zoomLevel.value
    }

    console.log('Dropping monomer at canvas coords:', { x, y }, monomerToUse)

    // Use ketcher's event - like ketcher-react does
    // This is the KEY: editor.events.placeLibraryItemOnCanvas.dispatch(item, {x, y})
    if (editorInstance.events?.placeLibraryItemOnCanvas) {
      editorInstance.events.placeLibraryItemOnCanvas.dispatch(monomerToUse, {
        x,
        y,
      })
      console.log('Successfully dispatched placeLibraryItemOnCanvas event')
    } else {
      console.warn('placeLibraryItemOnCanvas event not found')
    }
  } catch (e) {
    console.error('Failed to handle drop:', e)
  }
}

function handleWheel(event: WheelEvent) {
  event.preventDefault()

  if (zoomPan) {
    const delta = event.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP
    zoomPan.setZoomLevel(zoomPan.getZoomLevel() + delta)
  }
}

function handleContextMenu(event: MouseEvent) {
  // Context menu handling
  console.log('Context menu at:', event.clientX, event.clientY)
}

// Zoom controls
const ZOOM_STEP = 0.2

function zoomIn() {
  if (zoomPan) {
    zoomPan.zoomIn()
    zoomLevel.value = zoomPan.getZoomLevel()
  }
}

function zoomOut() {
  if (zoomPan) {
    zoomPan.zoomOut()
    zoomLevel.value = zoomPan.getZoomLevel()
  }
}

function resetZoom() {
  if (zoomPan) {
    zoomPan.resetZoom()
    zoomLevel.value = 1
  }
}

function setZoomLevel(level: number) {
  if (zoomPan) {
    zoomPan.setZoomLevel(level)
    zoomLevel.value = zoomPan.getZoomLevel()
  }
}

// Watch for zoom changes from parent
watch(() => props.zoom, (newZoom) => {
  if (newZoom !== zoomLevel.value) {
    setZoomLevel(newZoom)
  }
})

// Initialize canvas
function initializeCanvas() {
  if (!svgCanvas.value) return

  // Create SVG canvas manager
  svgCanvasManager = new SvgCanvas(svgCanvas.value)

  // Create zoom/pan manager
  zoomPan = new ZoomPan(svgCanvasManager, {
    onZoomChange: (level) => {
      zoomLevel.value = level
      emit('zoom-change', level)
      ruler?.update()
    },
  })

  // Create ruler
  ruler = new Ruler(svgCanvasManager, zoomPan)
  ruler.update()

  // Create renderer manager
  rendererManager = new RendererManager(svgCanvasManager)
  rendererManager.setTheme(DEFAULT_RENDER_THEME)

  // Emit canvas ready
  emit('canvas-ready', svgCanvas.value)

  console.log('Canvas initialized successfully')
}

// Demo: Add some test monomers
function addDemoMonomers() {
  if (!rendererManager) return

  // Create demo peptide monomers
  const demoMonomers = [
    {
      id: 'demo-1',
      label: 'A',
      position: { x: 100, y: 100 },
      selected: false,
      hovered: false,
      isModification: false,
      props: {
        MonomerName: 'Alanine',
        MonomerClass: 'PEPTIDE',
        MonomerNaturalAnalogCode: 'A',
      },
    },
    {
      id: 'demo-2',
      label: 'C',
      position: { x: 150, y: 100 },
      selected: false,
      hovered: false,
      isModification: false,
      props: {
        MonomerName: 'Cysteine',
        MonomerClass: 'PEPTIDE',
        MonomerNaturalAnalogCode: 'C',
      },
    },
    {
      id: 'demo-3',
      label: 'D',
      position: { x: 200, y: 100 },
      selected: false,
      hovered: false,
      isModification: false,
      props: {
        MonomerName: 'Aspartic Acid',
        MonomerClass: 'PEPTIDE',
        MonomerNaturalAnalogCode: 'D',
      },
    },
    {
      id: 'demo-4',
      label: 'R',
      position: { x: 100, y: 150 },
      selected: false,
      hovered: false,
      isModification: false,
      props: {
        MonomerName: 'Adenine',
        MonomerClass: 'RNA',
        MonomerNaturalAnalogCode: 'A',
      },
    },
    {
      id: 'demo-5',
      label: 'R',
      position: { x: 150, y: 150 },
      selected: false,
      hovered: false,
      isModification: false,
      props: {
        MonomerName: 'Ribose',
        MonomerClass: 'SUGAR',
      },
    },
    {
      id: 'demo-6',
      label: 'P',
      position: { x: 200, y: 150 },
      selected: false,
      hovered: false,
      isModification: false,
      props: {
        MonomerName: 'Phosphate',
        MonomerClass: 'PHOSPHATE',
      },
    },
  ]

  // Render demo monomers
  demoMonomers.forEach((monomer) => {
    rendererManager?.showEntity(monomer as any)
  })

  // Create demo bonds
  const demoBonds = [
    {
      id: 'bond-1',
      firstMonomerId: 'demo-1',
      secondMonomerId: 'demo-2',
      firstAttachmentPoint: 'R1',
      secondAttachmentPoint: 'R2',
      startPosition: { x: 110, y: 110 },
      endPosition: { x: 140, y: 110 },
      finished: true,
      isHorizontal: true,
      isOverlappedByMonomer: false,
      selected: false,
      hovered: false,
      mode: 'flex' as const,
    },
    {
      id: 'bond-2',
      firstMonomerId: 'demo-2',
      secondMonomerId: 'demo-3',
      firstAttachmentPoint: 'R1',
      secondAttachmentPoint: 'R2',
      startPosition: { x: 160, y: 110 },
      endPosition: { x: 190, y: 110 },
      finished: true,
      isHorizontal: true,
      isOverlappedByMonomer: false,
      selected: false,
      hovered: false,
      mode: 'flex' as const,
    },
  ]

  demoBonds.forEach((bond) => {
    rendererManager?.showEntity(bond as any)
  })
}

// Lifecycle
onMounted(() => {
  initializeCanvas()

  // Add demo content after a short delay
  setTimeout(() => {
    addDemoMonomers()
  }, 500)
})

onBeforeUnmount(() => {
  // Cleanup
  ruler?.destroy()
  zoomPan?.destroy()
  rendererManager?.destroy()
  svgCanvasManager?.destroy()
})

// Expose methods for parent components
defineExpose({
  zoomIn,
  zoomOut,
  resetZoom,
  setZoomLevel,
  getRendererManager: () => rendererManager,
  getZoomPan: () => zoomPan,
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

.ruler-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.horizontal-ruler-spacer {
  height: 20px;
  width: 100%;
}

.vertical-ruler-spacer {
  width: 20px;
  height: calc(100% - 20px);
  float: left;
}

/* Zoom controls */
.zoom-controls {
  position: absolute;
  bottom: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 4px 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.zoom-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: #f5f7fa;
  border-radius: 3px;
  cursor: pointer;
  font-size: 16px;
  color: #606266;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.zoom-btn:hover {
  background: #409eff;
  color: #fff;
}

.zoom-level {
  font-size: 12px;
  color: #606266;
  min-width: 45px;
  text-align: center;
}

/* Loading overlay */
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

/* Ruler styles */
:deep(.ruler-tick) {
  stroke: #999;
}

:deep(.ruler-label) {
  fill: #666;
  font-size: 10px;
}

:deep(.monomer) {
  cursor: pointer;
}

:deep(.monomer:hover) {
  opacity: 0.9;
}

:deep(.dynamic-element) {
  pointer-events: none;
}

:deep(.hydrogen-bond) {
  stroke-dasharray: 4, 4;
}
</style>
