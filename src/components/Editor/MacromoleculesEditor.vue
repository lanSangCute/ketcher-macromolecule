<template>
  <div class="macromolecules-editor" :class="editorClass">
    <!-- Loading Overlay -->
    <div v-if="isLoading" class="editor-loading">
      <el-icon class="is-loading" :size="32">
        <Loading />
      </el-icon>
      <span>Initializing Editor...</span>
    </div>

    <!-- Error Overlay -->
    <div v-if="error" class="editor-error">
      <el-icon :size="32" color="#f56c6c">
        <Warning />
      </el-icon>
      <span>{{ error.message }}</span>
      <el-button type="primary" size="small" @click="retryInit">Retry</el-button>
    </div>

    <!-- Top Toolbar -->
    <div class="editor-top">
      <slot name="top-toolbar">
        <TopToolbar
          :can-undo="canUndo"
          :can-redo="canRedo"
          :zoom="zoomLevel"
          :mode="layoutMode"
          :editor-type="editorType"
          @new="handleNew"
          @open="handleOpen"
          @save="handleSave"
          @undo="handleUndo"
          @redo="handleRedo"
          @export="handleExport"
          @import="handleImport"
          @zoom-in="handleZoomIn"
          @zoom-out="handleZoomOut"
          @zoom-reset="handleZoomReset"
          @mode-change="handleModeChange"
          @editor-switch="handleEditorSwitch"
        />
      </slot>
    </div>

    <div class="editor-body">
      <!-- Left Toolbar -->
      <div class="editor-left">
        <slot name="left-toolbar">
          <LeftToolbar
            :active-tool="activeTool"
            @select-tool="handleSelectTool"
          />
        </slot>
      </div>

      <!-- Main Canvas Area -->
      <div class="editor-main">
        <!-- SVG Canvas -->
        <svg
          ref="canvasElement"
          id="polymer-editor-canvas"
          class="editor-canvas"
          xmlns="http://www.w3.org/2000/svg"
          xmlns:xlink="http://www.w3.org/1999/xlink"
          @dragover.prevent="handleDragOver"
          @drop.prevent="handleDrop"
        >
          <!-- Defs for monomer avatars, arrows, etc. -->
          <defs ref="defsElement" />
          <!-- Main rendering group - CoreEditor uses .drawn-structures -->
          <g ref="mainGroup" class="main-render-group drawn-structures" />
        </svg>

        <!-- Floating Tools -->
        <FloatingTools v-if="showFloatingTools && hasSelectedEntities" />
      </div>

      <!-- Right Panel - Monomer Library -->
      <div v-if="showLibrary" class="editor-right">
        <slot name="library">
          <MonomerLibrary
            :monomers="monomersLibrary"
            :filter="libraryFilter"
            :favorites="libraryFavorites"
            @select-monomer="handleSelectMonomer"
            @select-preset="handleSelectPreset"
            @drag-start="handleDragStart"
            @toggle-favorite="handleToggleFavorite"
            @search="handleLibrarySearch"
            @filter-change="handleLibraryFilterChange"
          />
        </slot>
      </div>
    </div>

    <!-- Bottom Panel -->
    <div v-if="showProperties" class="editor-bottom">
      <slot name="properties">
        <PropertiesPanel :entities="selectedEntities" />
      </slot>
    </div>

    <!-- Context Menus -->
    <SequenceItemContextMenu
      v-if="showContextMenu && isSequenceMode"
      :position="contextMenuPosition"
      :selection="contextMenuSelection"
      @close="closeContextMenu"
      @action="handleContextMenuAction"
    />
    <SelectedMonomersContextMenu
      v-if="showContextMenu && !isSequenceMode && hasSelectedEntities"
      :position="contextMenuPosition"
      :selection="monomerSelection"
      @close="closeContextMenu"
      @action="handleContextMenuAction"
    />

    <!-- Modal Container -->
    <ModalContainer />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, provide, watch, nextTick } from 'vue'
import { Loading, Warning } from '@element-plus/icons-vue'
import { useEditorStore, useLibraryStore, useModalStore } from '@/stores'
import { useCoreEditor, KetcherKey } from '@/composables'
import { EditorType, ToolName, LayoutModeType, type LayoutMode } from '@/types'

// Components
import TopToolbar from '@/components/Toolbars/TopToolbar.vue'
import LeftToolbar from '@/components/Toolbars/LeftToolbar.vue'
import MonomerLibrary from '@/components/Library/MonomerLibrary.vue'
import FloatingTools from '@/components/shared/FloatingTools.vue'
import PropertiesPanel from '@/components/shared/PropertiesPanel.vue'
import SequenceItemContextMenu from '@/components/ContextMenu/SequenceItemContextMenu.vue'
import SelectedMonomersContextMenu from '@/components/ContextMenu/SelectedMonomersContextMenu.vue'
import ModalContainer from '@/components/Modals/ModalContainer.vue'

// Props
interface Props {
  ketcherId?: string
  mode?: EditorType
  layoutMode?: LayoutMode
  showLibrary?: boolean
  showProperties?: boolean
  showFloatingTools?: boolean
  monomersLibraryUpdate?: string | object
  monomersLibraryReplace?: string | object
  theme?: any
}

const props = withDefaults(defineProps<Props>(), {
  ketcherId: 'vue-ketcher-1',
  mode: EditorType.Macromolecules,
  layoutMode: undefined,
  showLibrary: true,
  showProperties: false,
  showFloatingTools: true,
  monomersLibraryUpdate: undefined,
  monomersLibraryReplace: undefined,
  theme: undefined,
})

// Emits
const emit = defineEmits<{
  init: [editor: any]
  ready: []
  change: [data: any]
  selection: [selection: any]
  zoom: [level: number]
  mode: [mode: LayoutMode]
  error: [error: Error]
}>()

// Stores
const editorStore = useEditorStore()
const libraryStore = useLibraryStore()
const modalStore = useModalStore()

// Canvas refs
const canvasElement = ref<SVGSVGElement | null>(null)
const defsElement = ref<SVGDefsElement | null>(null)
const mainGroup = ref<SVGGElement | null>(null)

// Context menu state
const showContextMenu = ref(false)
const contextMenuPosition = ref({ x: 0, y: 0 })
const contextMenuSelection = ref<any>(null)

// Monomer selection for context menu
const monomerSelection = computed(() => {
  if (!selectedEntities.value || selectedEntities.value.length === 0) {
    return null
  }

  const monomers = selectedEntities.value.filter((e: any) => e.entityType === 'monomer')
  return {
    monomerIds: monomers.map((m: any) => m.id),
    monomerClass: monomers[0]?.monomerClass,
    count: monomers.length,
  }
})

// Library state
const libraryFilter = ref({
  search: '',
  class: 'all' as const,
})
const libraryFavorites = computed(() => libraryStore.favorites)

// CoreEditor composable
const {
  editor,
  ketcher,
  isInitialized,
  isLoading,
  error,
  monomersLibrary,
  isSequenceMode,
  selectedEntities,
  hasSelectedEntities,
  initialize,
  destroy,
  selectTool,
  setLayoutMode,
  zoomIn,
  zoomOut,
  resetZoom,
  clearSelection,
  deleteSelected,
  undo,
  redo,
  switchToMacromolecules,
  switchToMicromolecules,
  updateMonomersLibrary,
} = useCoreEditor({
  canvas: canvasElement,
  theme: props.theme,
  monomersLibraryUpdate: props.monomersLibraryUpdate,
  monomersLibraryReplace: props.monomersLibraryReplace,
  onInit: (editorInstance) => {
    emit('init', editorInstance)
    emit('ready')
  },
  onDestroy: () => {
    // Cleanup handled by composable
  },
})

// Provide ketcher instance to children
provide(KetcherKey, ketcher)

// Computed from store
const activeTool = computed(() => editorStore.activeTool)
const zoomLevel = computed(() => editorStore.zoomLevel)
const layoutMode = computed(() => editorStore.editorLayoutMode)
const editorType = computed(() => editorStore.editorType)

const canUndo = computed(() => true) // Would need history state tracking
const canRedo = computed(() => true)

const editorClass = computed(() => ({
  'macromolecules-editor--loading': isLoading.value,
  'macromolecules-editor--error': error.value !== null,
  'macromolecules-editor--sequence': isSequenceMode.value,
  'macromolecules-editor--flex': !isSequenceMode.value,
}))

// Tool selection
function handleSelectTool(tool: ToolName) {
  selectTool(tool)
}

// File operations
function handleNew() {
  clearSelection()
  editorStore.destroyEditor()
  // Re-initialize
  nextTick(() => {
    if (canvasElement.value) {
      initialize()
    }
  })
}

function handleOpen() {
  modalStore.openModal('open' as any)
}

function handleSave() {
  modalStore.openModal('save' as any)
}

// History
function handleUndo() {
  undo()
}

function handleRedo() {
  redo()
}

// Export/Import
async function handleExport(format: string) {
  if (!editor.value) return

  try {
    let result: string
    switch (format) {
      case 'ket':
        result = await editor.value.getKet()
        break
      case 'mol':
        result = await editor.value.getMolfile('v2000')
        break
      case 'smiles':
        result = await editor.value.getSmiles()
        break
      case 'fasta':
        result = await editor.value.getFasta()
        break
      case 'sequence':
        result = await editor.value.getSequence('1-letter')
        break
      default:
        console.warn('Unknown export format:', format)
        return
    }
    // Trigger download
    downloadFile(result, `structure.${format}`)
  } catch (err) {
    console.error('Export failed:', err)
  }
}

function handleImport(data: string, _format?: string) {
  if (!editor.value) return
  editor.value.setMolecule(data)
}

// Zoom
function handleZoomIn() {
  zoomIn()
}

function handleZoomOut() {
  zoomOut()
}

function handleZoomReset() {
  resetZoom()
}

// Layout mode
function handleModeChange(mode: LayoutMode) {
  setLayoutMode(mode)
  emit('mode', mode)
}

// Editor switch
function handleEditorSwitch(type: EditorType) {
  if (type === EditorType.Macromolecules) {
    switchToMacromolecules()
  } else {
    switchToMicromolecules()
  }
}

// Monomer selection
function handleSelectMonomer(monomer: any) {
  // Set the selected monomer for placement via ketcher-core
  console.log('Selected monomer:', monomer)
  selectTool(ToolName.monomer, { monomer })
  editorStore.setSelectedMonomer(monomer)
}

function handleSelectPreset(preset: any) {
  // Handle RNA preset selection
  console.log('Select preset:', preset)
}

function handleDragStart(monomer: any, event: DragEvent) {
  // Handle drag from library to canvas
  event.dataTransfer?.setData('application/json', JSON.stringify(monomer))
}

function handleDragOver(event: DragEvent) {
  // Allow drop by preventing default
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

function handleDrop(event: DragEvent) {
  // Support both 'monomer' and 'application/json' data types
  let data = event.dataTransfer?.getData('monomer')
  if (!data) {
    data = event.dataTransfer?.getData('application/json')
  }
  if (!data) return

  try {
    const monomerData = JSON.parse(data)
    console.log('Drop data:', monomerData)
    
    // Get the editor instance from window (set in useCoreEditor)
    const editorInstance = (window as any).ketcherEditor
    if (!editorInstance) {
      console.error('Editor instance not found - make sure editor is initialized')
      return
    }

    // Try to find the monomer in editor's library first
    let monomerToUse = monomerData
    if (editorInstance.monomersLibrary) {
      const libraryMonomer = editorInstance.monomersLibrary.find(
        (m: any) => m.id === monomerData.id
      )
      if (libraryMonomer) {
        monomerToUse = libraryMonomer
      }
    }

    // Get drop position relative to canvas (screen coordinates)
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    let x = event.clientX - rect.left
    let y = event.clientY - rect.top

    console.log('Drop position (screen):', { x, y })

    // 🎯 Key fix: Convert screen coordinates to canvas coordinates
    // Using ketcher's ZoomTool transform (like ketcher-react does)
    if (editorInstance.zoomTool?.zoomTransform) {
      const transform = editorInstance.zoomTool.zoomTransform
      // Apply offset for the drag point and invert the transformation
      const adjustedX = x + transform.k * 15
      const adjustedY = y + transform.k * 15
      ;[x, y] = transform.invert([adjustedX, adjustedY])
      console.log('Drop position (canvas, transformed):', { x, y })
    } else {
      // Fallback: assume 1:1 mapping if zoomTool not available
      console.log('Warning: zoomTool not available, using direct coordinates')
    }

    // Use ketcher's event - like ketcher-react does
    // This is the KEY: editor.events.placeLibraryItemOnCanvas.dispatch(item, {x, y})
    if (editorInstance.events?.placeLibraryItemOnCanvas) {
      console.log('Dispatching placeLibraryItemOnCanvas with:', monomerToUse, { x, y })
      editorInstance.events.placeLibraryItemOnCanvas.dispatch(monomerToUse, {
        x,
        y,
      })
      console.log('✅ Successfully dispatched placeLibraryItemOnCanvas event')
    } else {
      console.error('placeLibraryItemOnCanvas event not found on editor')
    }
  } catch (e) {
    console.error('Failed to handle drop:', e)
  }
}

function handleToggleFavorite(monomerId: string) {
  libraryStore.toggleFavorite(monomerId)
}

function handleLibrarySearch(search: string) {
  libraryFilter.value.search = search
}

function handleLibraryFilterChange(filter: any) {
  libraryFilter.value = filter
}

// Context menu
function closeContextMenu() {
  showContextMenu.value = false
}

function handleContextMenuAction(action: string) {
  switch (action) {
    case 'delete':
      deleteSelected()
      break
    case 'duplicate':
      // TODO: Implement duplicate
      break
    case 'rotate':
      // TODO: Implement rotate
      break
    case 'properties':
      modalStore.openModal('properties' as any)
      break
  }
  closeContextMenu()
}

// Retry initialization
function retryInit() {
  if (canvasElement.value) {
    initialize()
  }
}

// File download helper
function downloadFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// Watch for canvas element
watch(canvasElement, (newCanvas) => {
  if (newCanvas && !isInitialized.value) {
    initialize()
  }
})

// Watch for library updates
watch([() => props.monomersLibraryUpdate, () => props.monomersLibraryReplace],
  ([update, replace]) => {
    if (replace) {
      updateMonomersLibrary(replace)
    } else if (update) {
      updateMonomersLibrary(update)
    }
  }
)

// Lifecycle
onMounted(() => {
  editorStore.init()
  editorStore.setEditorType(props.mode)

  if (props.layoutMode) {
    editorStore.setLayoutMode(props.layoutMode)
  } else {
    editorStore.setLayoutMode(LayoutModeType.Flex)
  }
})

onUnmounted(() => {
  destroy()
})
</script>

<style scoped>
.macromolecules-editor {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background-color: var(--editor-bg, #f5f7fa);
  overflow: hidden;
  position: relative;
}

.editor-loading,
.editor-error {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background: rgba(255, 255, 255, 0.9);
  z-index: 1000;
}

.editor-top {
  flex-shrink: 0;
  height: 40px;
  background: white;
  border-bottom: 1px solid #e4e7ed;
  z-index: 100;
}

.editor-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.editor-left {
  flex-shrink: 0;
  width: 60px;
  background: white;
  border-right: 1px solid #e4e7ed;
}

.editor-main {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.editor-canvas {
  width: 100%;
  height: 100%;
  background: white;
}

.editor-right {
  flex-shrink: 0;
  width: 300px;
  background: white;
  border-left: 1px solid #e4e7ed;
  overflow: hidden;
}

.editor-bottom {
  flex-shrink: 0;
  height: 200px;
  background: white;
  border-top: 1px solid #e4e7ed;
}

/* Sequence mode specific styling */
.macromolecules-editor--sequence .editor-main {
  display: flex;
  flex-direction: column;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .macromolecules-editor {
    --editor-bg: #1a1a1a;
  }

  .editor-top,
  .editor-left,
  .editor-right,
  .editor-bottom {
    background: #242424;
    border-color: #3a3a3a;
  }

  .editor-canvas {
    background: #1a1a1a;
  }

  .editor-loading,
  .editor-error {
    background: rgba(26, 26, 26, 0.9);
    color: white;
  }
}
</style>