/**
 * Editor Composable - Manages editor state and operations
 */

import { ref, computed, watch } from 'vue'
import { useEditorStore } from '@/stores'
import { ToolName, EditorType, type LayoutMode, LayoutModeType } from '@/types'

export interface UseEditorOptions {
  canvas?: SVGSVGElement | null
  onSelectionChange?: (selection: any) => void
  onZoomChange?: (level: number) => void
  onModeChange?: (mode: LayoutMode) => void
}

export function useEditor(options: UseEditorOptions = {}) {
  const { canvas, onSelectionChange, onZoomChange, onModeChange } = options

  const editorStore = useEditorStore()

  // State refs
  const editorCanvas = ref<SVGSVGElement | null>(canvas || null)

  // Computed
  const editor = computed(() => editorStore.editor)
  const isReady = computed(() => editorStore.isReady)
  const activeTool = computed(() => editorStore.activeTool)
  const isHandTool = computed(() => editorStore.isHandToolSelected)
  const zoomLevel = computed(() => editorStore.zoomLevel)
  const selection = computed(() => editorStore.selection)
  const layoutMode = computed(() => editorStore.editorLayoutMode)
  const isSequenceMode = computed(() => editorStore.isSequenceMode)
  const isSequenceEditMode = computed(() => editorStore.isSequenceEditMode)

  // Tool selection
  function selectTool(tool: ToolName) {
    editorStore.selectTool(tool)
    // Also update editor instance if available
    if (editor.value?.selectTool) {
      editor.value.selectTool(tool)
    }
  }

  function selectSelectTool() {
    selectTool(ToolName.selectRectangle)
  }

  function selectHandTool() {
    selectTool(ToolName.hand)
  }

  function selectBondTool() {
    selectTool(ToolName.bondSingle)
  }

  function selectEraserTool() {
    selectTool(ToolName.erase)
  }

  // Zoom operations
  function zoomIn() {
    editorStore.zoomIn()
    if (editor.value?.zoomTool) {
      editor.value.zoomTool.zoomIn()
    }
    onZoomChange?.(editorStore.zoomLevel)
  }

  function zoomOut() {
    editorStore.zoomOut()
    if (editor.value?.zoomTool) {
      editor.value.zoomTool.zoomOut()
    }
    onZoomChange?.(editorStore.zoomLevel)
  }

  function setZoom(level: number) {
    editorStore.setZoomLevel(level)
    if (editor.value?.zoomTool) {
      editor.value.zoomTool.zoomTo(level)
    }
    onZoomChange?.(level)
  }

  function resetZoom() {
    editorStore.resetZoom()
    if (editor.value?.zoomTool) {
      editor.value.zoomTool.resetZoom()
    }
    onZoomChange?.(1)
  }

  // Layout mode
  function setLayoutMode(mode: LayoutMode) {
    editorStore.setLayoutMode(mode)
    if (editor.value?.events?.selectMode) {
      editor.value.events.selectMode.dispatch(mode)
    }
    onModeChange?.(mode)
  }

  function setFlexMode() {
    setLayoutMode(LayoutModeType.Flex)
  }

  function setSnakeMode() {
    setLayoutMode(LayoutModeType.Snake)
  }

  function setSequenceMode() {
    setLayoutMode(LayoutModeType.Sequence)
  }

  // Selection
  function clearSelection() {
    editorStore.clearSelection()
    if (editor.value?.drawingEntitiesManager) {
      const changes = editor.value.drawingEntitiesManager.unselectAllDrawingEntities()
      if (editor.value.renderersContainer) {
        editor.value.renderersContainer.update(changes)
      }
    }
  }

  // Editor type
  function switchToMacromolecules() {
    editorStore.setEditorType(EditorType.Macromolecules)
    if (editor.value?.switchToMacromolecules) {
      editor.value.switchToMacromolecules()
    }
  }

  function switchToMicromolecules() {
    editorStore.setEditorType(EditorType.Micromolecules)
    if (editor.value?.switchToMicromolecules) {
      editor.value.switchToMicromolecules()
    }
  }

  // Undo/Redo
  function undo() {
    if (editor.value?.events?.selectHistory) {
      editor.value.events.selectHistory.dispatch('undo')
    }
  }

  function redo() {
    if (editor.value?.events?.selectHistory) {
      editor.value.events.selectHistory.dispatch('redo')
    }
  }

  // Clear canvas
  function clearCanvas() {
    if (editor.value?.drawingEntitiesManager) {
      editor.value.drawingEntitiesManager.clearCanvas()
      if (editor.value.renderersContainer) {
        editor.value.renderersContainer.update()
      }
    }
  }

  // Watch for selection changes
  watch(selection, (newSelection) => {
    onSelectionChange?.(newSelection)
  })

  return {
    // State
    editorCanvas,

    // Computed
    editor,
    isReady,
    activeTool,
    isHandTool,
    zoomLevel,
    selection,
    layoutMode,
    isSequenceMode,
    isSequenceEditMode,

    // Tool actions
    selectTool,
    selectSelectTool,
    selectHandTool,
    selectBondTool,
    selectEraserTool,

    // Zoom actions
    zoomIn,
    zoomOut,
    setZoom,
    resetZoom,

    // Layout mode
    setLayoutMode,
    setFlexMode,
    setSnakeMode,
    setSequenceMode,

    // Selection
    clearSelection,

    // Editor type
    switchToMacromolecules,
    switchToMicromolecules,

    // History
    undo,
    redo,

    // Canvas
    clearCanvas,
  }
}