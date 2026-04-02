/**
 * Editor Store - Manages the main editor state
 * Based on ketcher-macromolecules/src/state/common/editorSlice.ts
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  EditorType,
  type LayoutMode,
  ToolName,
  type EditorStatePreview,
  PreviewType,
  type EditorSelection,
} from '@/types'

// Editor instance type - will be properly typed when ketcher-core is integrated
export type CoreEditor = any

export const useEditorStore = defineStore('editor', () => {
  // State
  const ketcherId = ref<string>('')
  const isReady = ref<boolean | null>(null)
  const activeTool = ref<ToolName>(ToolName.selectRectangle)
  const editor = ref<CoreEditor | null>(null)
  const editorType = ref<EditorType>(EditorType.Macromolecules)
  const editorLayoutMode = ref<LayoutMode | undefined>(undefined)
  const preview = ref<EditorStatePreview>({
    type: PreviewType.Monomer,
    monomer: undefined,
    style: {},
  })
  const selection = ref<EditorSelection | null>(null)
  const isContextMenuActive = ref<boolean>(false)
  const isHandToolSelected = ref<boolean>(false)
  const zoomLevel = ref<number>(1)
  const selectedMonomer = ref<any>(null)

  // Getters
  const isMacromoleculesMode = computed(() => editorType.value === EditorType.Macromolecules)
  const isSequenceMode = computed(() => editor.value?.isSequenceMode ?? false)
  const isSequenceEditMode = computed(() => editor.value?.isSequenceEditMode ?? false)
  const hasSelection = computed(() => {
    const sel = selection.value
    return sel && ((sel.atoms?.length ?? 0) > 0 || (sel.monomers?.length ?? 0) > 0)
  })

  // Actions
  function init() {
    isReady.value = false
  }

  function initKetcherId(id: string) {
    ketcherId.value = id
  }

  function setReady(ready: boolean) {
    isReady.value = ready
  }

  function selectTool(tool: ToolName) {
    activeTool.value = tool
    // Update hand tool state
    isHandToolSelected.value = tool === ToolName.hand
  }

  function setSelectedMonomer(monomer: any) {
    selectedMonomer.value = monomer
    if (monomer) {
      activeTool.value = ToolName.monomer
    }
  }

  function setEditor(editorInstance: CoreEditor) {
    editor.value = editorInstance
    isReady.value = true
  }

  function destroyEditor() {
    if (editor.value) {
      editor.value.destroy?.()
    }
    editor.value = null
    isReady.value = null
  }

  function setEditorType(type: EditorType) {
    editorType.value = type
  }

  function setLayoutMode(mode: LayoutMode) {
    editorLayoutMode.value = mode
  }

  function showPreview(previewData: EditorStatePreview | undefined) {
    preview.value = previewData ?? {
      type: PreviewType.Monomer,
      monomer: undefined,
      style: {},
    }
  }

  function hidePreview() {
    preview.value = {
      type: PreviewType.Monomer,
      monomer: undefined,
      style: {},
    }
  }

  function setSelection(newSelection: EditorSelection | null) {
    selection.value = newSelection
  }

  function clearSelection() {
    selection.value = null
  }

  function setContextMenuActive(active: boolean) {
    isContextMenuActive.value = active
  }

  function setZoomLevel(level: number) {
    zoomLevel.value = Math.max(0.2, Math.min(4.0, level))
  }

  function zoomIn() {
    setZoomLevel(zoomLevel.value * 1.2)
  }

  function zoomOut() {
    setZoomLevel(zoomLevel.value / 1.2)
  }

  function resetZoom() {
    zoomLevel.value = 1
  }

  return {
    // State
    ketcherId,
    isReady,
    activeTool,
    editor,
    editorType,
    editorLayoutMode,
    preview,
    selection,
    isContextMenuActive,
    isHandToolSelected,
    zoomLevel,
    selectedMonomer,

    // Getters
    isMacromoleculesMode,
    isSequenceMode,
    isSequenceEditMode,
    hasSelection,

    // Actions
    init,
    initKetcherId,
    setReady,
    selectTool,
    setSelectedMonomer,
    setEditor,
    destroyEditor,
    setEditorType,
    setLayoutMode,
    showPreview,
    hidePreview,
    setSelection,
    clearSelection,
    setContextMenuActive,
    setZoomLevel,
    zoomIn,
    zoomOut,
    resetZoom,
  }
})