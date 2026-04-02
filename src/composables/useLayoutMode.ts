/**
 * Layout Mode Composable - Manages layout mode switching and initialization
 */

import { ref, computed, watch } from 'vue'
import { useEditorStore } from '@/stores'
import { LayoutModeType, type LayoutMode } from '@/types'
import { FlexMode, SnakeMode, SequenceMode, BaseMode } from '@/modes'
import { CoreEditor } from './useCoreEditor'

export function useLayoutMode() {
  const editorStore = useEditorStore()

  // Current mode instance
  const currentMode = ref<BaseMode | null>(null)
  const isInitializing = ref(false)

  // Computed
  const layoutMode = computed(() => editorStore.editorLayoutMode)
  const isFlexMode = computed(() => editorStore.editorLayoutMode === LayoutModeType.Flex)
  const isSnakeMode = computed(() => editorStore.editorLayoutMode === LayoutModeType.Snake)
  const isSequenceMode = computed(() => editorStore.editorLayoutMode === LayoutModeType.Sequence)
  const isSequenceEditMode = computed(() => {
    const editor = editorStore.editor as CoreEditor
    return editor?.isSequenceEditMode ?? false
  })

  // Initialize mode
  function initializeMode(mode: LayoutMode, editor: CoreEditor): void {
    if (!editor) return

    isInitializing.value = true

    try {
      // Create mode instance based on type
      let modeInstance: BaseMode

      switch (mode) {
        case LayoutModeType.Flex:
          modeInstance = new FlexMode()
          break
        case LayoutModeType.Snake:
          modeInstance = new SnakeMode()
          break
        case LayoutModeType.Sequence:
          modeInstance = new SequenceMode()
          break
        default:
          modeInstance = new FlexMode()
      }

      // Initialize the mode
      const command = modeInstance.initialize(true, false, false)

      // Update editor mode
      if (editor.mode) {
        editor.mode.destroy()
      }

      // Store mode instance
      currentMode.value = modeInstance

      // Execute the command
      if (command && editor.renderersContainer) {
        editor.renderersContainer.update(command)
      }

      // Update store
      editorStore.setLayoutMode(mode)

      // Scroll to view if needed
      if (modeInstance.scrollForView) {
        modeInstance.scrollForView()
      }
    } catch (error) {
      console.error('Failed to initialize layout mode:', error)
    } finally {
      isInitializing.value = false
    }
  }

  // Switch to Flex mode
  function setFlexMode(): void {
    const editor = editorStore.editor as CoreEditor
    if (editor && layoutMode.value !== LayoutModeType.Flex) {
      initializeMode(LayoutModeType.Flex, editor)
    }
  }

  // Switch to Snake mode
  function setSnakeMode(): void {
    const editor = editorStore.editor as CoreEditor
    if (editor && layoutMode.value !== LayoutModeType.Snake) {
      initializeMode(LayoutModeType.Snake, editor)
    }
  }

  // Switch to Sequence mode
  function setSequenceMode(): void {
    const editor = editorStore.editor as CoreEditor
    if (editor && layoutMode.value !== LayoutModeType.Sequence) {
      initializeMode(LayoutModeType.Sequence, editor)
    }
  }

  // Set layout mode (generic)
  function setLayoutMode(mode: LayoutMode): void {
    const editor = editorStore.editor as CoreEditor
    if (editor) {
      initializeMode(mode, editor)
    }
  }

  // Handle keyboard events in sequence mode
  function handleKeyDown(event: KeyboardEvent): void {
    if (currentMode.value && isSequenceMode.value) {
      currentMode.value.onKeyDown(event)
    }
  }

  // Enter sequence edit mode
  function enterSequenceEditMode(): void {
    if (currentMode.value instanceof SequenceMode) {
      currentMode.value.turnOnEditMode()
    }
  }

  // Exit sequence edit mode
  function exitSequenceEditMode(): void {
    if (currentMode.value instanceof SequenceMode) {
      currentMode.value.turnOffEditMode()
    }
  }

  // Toggle sequence edit mode
  function toggleSequenceEditMode(): void {
    if (currentMode.value instanceof SequenceMode) {
      if (currentMode.value.isEditMode) {
        currentMode.value.turnOffEditMode()
      } else {
        currentMode.value.turnOnEditMode()
      }
    }
  }

  // Enable/disable sync edit mode
  function setSyncEditMode(enabled: boolean): void {
    if (currentMode.value instanceof SequenceMode) {
      if (enabled) {
        currentMode.value.turnOnSyncEditMode()
      } else {
        currentMode.value.turnOffSyncEditMode()
      }
    }
  }

  // Start new sequence
  function startNewSequence(indexOfRowBefore?: number): void {
    if (currentMode.value instanceof SequenceMode) {
      currentMode.value.startNewSequence({ indexOfRowBefore: indexOfRowBefore ?? -1 })
    }
  }

  // Cleanup
  function destroy(): void {
    if (currentMode.value) {
      currentMode.value.destroy()
      currentMode.value = null
    }
  }

  return {
    // State
    currentMode,
    isInitializing,

    // Computed
    layoutMode,
    isFlexMode,
    isSnakeMode,
    isSequenceMode,
    isSequenceEditMode,

    // Methods
    initializeMode,
    setFlexMode,
    setSnakeMode,
    setSequenceMode,
    setLayoutMode,
    handleKeyDown,
    enterSequenceEditMode,
    exitSequenceEditMode,
    toggleSequenceEditMode,
    setSyncEditMode,
    startNewSequence,
    destroy,
  }
}
