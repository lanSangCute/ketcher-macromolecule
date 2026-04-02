/**
 * CoreEditor Composable - Manages CoreEditor instance for macromolecules editing
 *
 * Based on ketcher-macromolecules/src/state/common/editorSlice.ts
 */

import { ref, computed, watch, onMounted, onUnmounted, type Ref } from 'vue'
import { useEditorStore, useLibraryStore } from '@/stores'
import { ToolName, EditorType, type LayoutMode } from '@/types'

// CoreEditor type from ketcher-core
export type CoreEditor = any
type DrawingEntitiesManager = any
type Ketcher = any

export interface UseCoreEditorOptions {
  canvas: Ref<SVGSVGElement | null>
  ketcherId?: string
  theme?: any
  monomersLibraryUpdate?: string | object
  monomersLibraryReplace?: string | object
  onInit?: (editor: CoreEditor) => void
  onDestroy?: () => void
}

export function useCoreEditor(options: UseCoreEditorOptions) {
  const {
    canvas,
    theme,
    monomersLibraryUpdate,
    monomersLibraryReplace,
    onInit,
    onDestroy,
  } = options

  const editorStore = useEditorStore()
  const libraryStore = useLibraryStore()

  // Editor instance
  const editor = ref<CoreEditor | null>(null)
  const ketcher = ref<Ketcher | null>(null)
  const isInitialized = ref(false)
  const isLoading = ref(false)
  const error = ref<Error | null>(null)

  // Computed properties
  const drawingEntitiesManager = computed<DrawingEntitiesManager | null>(
    () => editor.value?.drawingEntitiesManager ?? null
  )

  const monomersLibrary = computed(
    () => editor.value?.monomersLibrary ?? []
  )

  const isSequenceMode = computed(
    () => editor.value?.isSequenceMode ?? false
  )

  const isSequenceEditMode = computed(
    () => editor.value?.isSequenceEditMode ?? false
  )

  const currentMode = computed<LayoutMode | null>(
    () => editor.value?.mode?.modeName ?? null
  )

  const isHandToolSelected = computed(
    () => editor.value?.isHandToolSelected ?? false
  )

  const selectedEntities = computed(
    () => editor.value?.drawingEntitiesManager?.selectedEntitiesArr ?? []
  )

  const hasSelectedEntities = computed(
    () => selectedEntities.value.length > 0
  )

  // Initialize CoreEditor
  async function initialize() {
    if (!canvas.value) {
      error.value = new Error('Canvas element is required')
      return null
    }

    isLoading.value = true
    error.value = null

    try {
      // Import ketcher-core modules
      const { CoreEditor, KetcherBuilder } = await import('ketcher-core')
      const { StandaloneStructServiceProvider } = await import('ketcher-standalone')

      // Step 1: Create Ketcher instance first (registers in ketcherProvider)
      const structServiceProvider = new StandaloneStructServiceProvider()
      const ketcherInstance = new KetcherBuilder()
        .withStructServiceProvider(structServiceProvider)
        .build()

      ketcher.value = ketcherInstance
      const ketcherId = ketcherInstance.id

      // Update store with ketcher info
      editorStore.initKetcherId(ketcherId)
      editorStore.setReady(true)

      // Step 2: Create CoreEditor with the ketcherId
      const editorInstance = new CoreEditor({
        ketcherId,
        theme: theme || getDefaultTheme(),
        canvas: canvas.value,
      })

      // Initialize monomers library - use direct update to avoid serverSettings issue
      if (monomersLibraryReplace) {
        try {
          // Try direct update first (bypasses ketcher.ensureMonomersLibraryDataInKetFormat)
          editorInstance.clearMonomersLibrary()
          editorInstance.updateMonomersLibrary(monomersLibraryReplace as any)
        } catch (e) {
          console.warn('Failed to load monomer library:', e)
        }
      } else if (monomersLibraryUpdate) {
        try {
          editorInstance.updateMonomersLibrary(monomersLibraryUpdate as any)
        } catch (e) {
          console.warn('Failed to update monomer library:', e)
        }
      }

      editor.value = editorInstance
      editorStore.setEditor(editorInstance)
      editorStore.setEditorType(EditorType.Macromolecules)
      isInitialized.value = true

      // Update library store
      if (editorInstance.monomersLibrary) {
        libraryStore.setMonomers(editorInstance.monomersLibrary as any[])
      }

      onInit?.(editorInstance)

      return editorInstance
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err))
      error.value = errorObj
      console.error('Failed to initialize CoreEditor:', errorObj)
      return null
    } finally {
      isLoading.value = false
    }
  }

  // Destroy CoreEditor
  function destroy() {
    if (editor.value) {
      editor.value.destroy()
      editor.value = null
      isInitialized.value = false
      editorStore.destroyEditor()
      onDestroy?.()
    }
  }

  // Tool selection
  function selectTool(toolName: ToolName, options?: any) {
    if (editor.value) {
      editor.value.selectTool(toolName, options)
      editorStore.selectTool(toolName)
    }
  }

  // Layout mode
  function setLayoutMode(mode: LayoutMode) {
    if (editor.value?.events?.selectMode) {
      editor.value.events.selectMode.dispatch(mode)
      editorStore.setLayoutMode(mode)
    }
  }

  // Zoom operations
  function zoomIn() {
    editor.value?.zoomTool?.zoomIn()
  }

  function zoomOut() {
    editor.value?.zoomTool?.zoomOut()
  }

  function setZoom(value: number) {
    editor.value?.zoomTool?.zoomTo(value)
    editorStore.setZoomLevel(value)
  }

  function resetZoom() {
    editor.value?.zoomTool?.resetZoom()
    editorStore.resetZoom()
  }

  // Selection operations
  function clearSelection() {
    if (editor.value?.drawingEntitiesManager) {
      const changes = editor.value.drawingEntitiesManager.unselectAllDrawingEntities()
      editor.value.renderersContainer?.update(changes)
      editorStore.clearSelection()
    }
  }

  function deleteSelected() {
    if (editor.value) {
      editor.value.events?.deleteSelectedStructure?.dispatch()
    }
  }

  // History operations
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

  // Mode switching
  function switchToMacromolecules() {
    editor.value?.switchToMacromolecules()
    editorStore.setEditorType(EditorType.Macromolecules)
  }

  function switchToMicromolecules() {
    editor.value?.switchToMicromolecules()
    editorStore.setEditorType(EditorType.Micromolecules)
  }

  // Monomer library
  function updateMonomersLibrary(data: string | object) {
    if (editor.value) {
      editor.value.updateMonomersLibrary(data)
      libraryStore.setMonomers(editor.value.monomersLibrary)
    }
  }

  // Event subscriptions
  function subscribeToEvents() {
    if (!editor.value) return

    const unsubscribers: Array<() => void> = []

    // Subscribe to layout mode changes
    if (editor.value.events?.layoutModeChange) {
      editor.value.events.layoutModeChange.add((mode: LayoutMode) => {
        editorStore.setLayoutMode(mode)
      })
    }

    // Subscribe to selection changes
    if (editor.value.events?.selectEntities) {
      editor.value.events.selectEntities.add((entities: any[]) => {
        editorStore.setSelection({ monomers: entities.map(e => e.id) })
      })
    }

    // Subscribe to library updates
    if (editor.value.events?.updateMonomersLibrary) {
      editor.value.events.updateMonomersLibrary.add(() => {
        libraryStore.setMonomers(editor.value.monomersLibrary)
      })
    }

    return () => {
      unsubscribers.forEach(unsub => unsub())
    }
  }

  // Lifecycle
  onMounted(() => {
    if (canvas.value) {
      initialize()
    }
  })

  onUnmounted(() => {
    destroy()
  })

  // Watch for canvas changes
  watch(canvas, (newCanvas) => {
    if (newCanvas && !editor.value) {
      initialize()
    }
  })

  return {
    // State
    editor,
    ketcher,
    isInitialized,
    isLoading,
    error,

    // Computed
    drawingEntitiesManager,
    monomersLibrary,
    isSequenceMode,
    isSequenceEditMode,
    currentMode,
    isHandToolSelected,
    selectedEntities,
    hasSelectedEntities,

    // Methods
    initialize,
    destroy,
    selectTool,
    setLayoutMode,
    zoomIn,
    zoomOut,
    setZoom,
    resetZoom,
    clearSelection,
    deleteSelected,
    undo,
    redo,
    switchToMacromolecules,
    switchToMicromolecules,
    updateMonomersLibrary,
    subscribeToEvents,
  }
}

/**
 * Default theme for the editor
 */
function getDefaultTheme() {
  return {
    ketcher: {
      color: {
        background: {
          canvas: '#ffffff',
        },
      },
      shadow: {
        mainLayoutBlocks: '0 2px 12px rgba(0, 0, 0, 0.08)',
      },
    },
  }
}