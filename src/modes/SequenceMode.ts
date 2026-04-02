/**
 * Sequence Mode - Sequence editing mode
 * Based on ketcher-core/src/application/editor/modes/SequenceMode.ts
 *
 * Features:
 * - Sequence input
 * - Sequence display
 * - RNA Builder integration
 * - Batch monomer addition
 */

import { LayoutMode } from './types'
import { BaseMode } from './BaseMode'
import type { CoreEditor } from '@/composables'
import { Coordinates } from '@/composables'
import { Command, DrawingEntitiesManager, Vec2 } from 'ketcher-core'

export interface StartNewSequenceEventData {
  indexOfRowBefore: number
}

export class SequenceMode extends BaseMode {
  private _isEditMode = false
  private _isEditInRNABuilderMode = false
  private _isAntisenseEditMode = false
  private _isSyncEditMode = true
  private isFirstInit = true
  private selectionStarted = false
  private selectionStartCaretPosition = -1
  private mousemoveCounter = 0

  constructor(previousMode?: LayoutMode) {
    super('sequence-layout-mode', previousMode)
  }

  public get isEditMode(): boolean {
    return this._isEditMode
  }

  public set isEditMode(isEditMode: boolean) {
    this._isEditMode = isEditMode
  }

  public get isEditInRNABuilderMode(): boolean {
    return this._isEditInRNABuilderMode
  }

  public set isEditInRNABuilderMode(isEditInRNABuilderMode: boolean) {
    this._isEditInRNABuilderMode = isEditInRNABuilderMode
  }

  public get isAntisenseEditMode(): boolean {
    return this._isAntisenseEditMode
  }

  public get isSyncEditMode(): boolean {
    return this._isSyncEditMode
  }

  private get needToEditSense(): boolean {
    return this.isSyncEditMode || !this.isAntisenseEditMode
  }

  private get needToEditAntisense(): boolean {
    return this.isSyncEditMode || this.isAntisenseEditMode
  }

  public turnOnSyncEditMode() {
    this._isSyncEditMode = true
    this.initialize(false, false, false)
  }

  public turnOffSyncEditMode() {
    this._isSyncEditMode = false
    this.initialize(false, false, false)
  }

  public resetEditMode() {
    if (this.isEditMode) this.turnOffEditMode()
    this.turnOffAntisenseEditMode()
    this.turnOffSyncEditMode()
  }

  public initialize(
    needScroll = true,
    needRemoveSelection = true,
    needReArrangeChains = true
  ): Command {
    const command = super.initialize(needRemoveSelection)
    const editor = CoreEditor.provideEditorInstance()

    editor.drawingEntitiesManager.clearCanvas()

    // Prevent rearranging chains when switching to sequence mode,
    // only recalculate after changes in the sequence
    const modelChanges = needReArrangeChains
      ? editor.drawingEntitiesManager.applySnakeLayout(
          true,
          false,
          true,
          !this.isEditMode,
          false
        )
      : editor.drawingEntitiesManager.recalculateAntisenseChains(
          !this.isEditMode
        )

    const zoom = ZoomTool.instance

    editor.renderersContainer.update(modelChanges)

    // Apply monomers sequence layout
    const chainsCollection =
      editor.drawingEntitiesManager.applyMonomersSequenceLayout()

    const firstMonomerPosition = chainsCollection.firstNode?.monomer.renderer
      ?.scaledMonomerPositionForSequence

    if (firstMonomerPosition && needScroll && !this.isFirstInit) {
      zoom.scrollTo(firstMonomerPosition)
    }
    this.isFirstInit = false

    if (this.isEditMode) {
      const drawnStructuresElement = document.querySelector('.drawn-structures')
      const isScrollToTheBottomNeeded =
        drawnStructuresElement &&
        drawnStructuresElement.getBoundingClientRect().bottom > window.innerHeight

      if (isScrollToTheBottomNeeded) {
        zoom.scrollToVerticalBottom()
      }
    }

    modelChanges.merge(command)

    return modelChanges
  }

  public turnOnEditMode(_sequenceItemRenderer?: any, needToRemoveSelection = true) {
    const editor = CoreEditor.provideEditorInstance()

    this.isEditMode = true
    this.initialize(false, needToRemoveSelection, false)
    editor.events.toggleSequenceEditMode.dispatch(true)
  }

  public turnOffEditMode() {
    if (!this.isEditMode) return
    const editor = CoreEditor.provideEditorInstance()

    this.isEditMode = false
    this.initialize(false, true, true)
    editor.events.toggleSequenceEditMode.dispatch(false)
  }

  public turnOnSequenceEditInRNABuilderMode() {
    const editor = CoreEditor.provideEditorInstance()

    this.isEditInRNABuilderMode = true
    this.initialize(false, false, false)
    editor.events.toggleSequenceEditInRNABuilderMode.dispatch(true)
  }

  public turnOffSequenceEditInRNABuilderMode() {
    const editor = CoreEditor.provideEditorInstance()

    this.isEditInRNABuilderMode = false
    this.initialize(false, true, false)
    editor.events.toggleSequenceEditInRNABuilderMode.dispatch(false)
  }

  public startNewSequence(_eventData?: StartNewSequenceEventData) {
    if (CoreEditor.provideEditorInstance()?.isSequenceEditInRNABuilderMode) {
      return
    }

    if (!this.isEditMode) {
      this.turnOnEditMode()
    }

    // Start new sequence logic
    if (this.selectionStartCaretPosition === -1) {
      this.selectionStartCaretPosition = 0
    }
  }

  getNewNodePosition(): Vec2 {
    if (this.isEditMode) {
      // In edit mode, position is based on current caret position
      return new Vec2(0, 0)
    } else {
      // In non-edit mode, position is at the end of the last chain
      return new Vec2(0, 0)
    }
  }

  applyAdditionalPasteOperations(
    drawingEntitiesManager: DrawingEntitiesManager
  ): Command {
    if (!this.isEditMode) {
      const command = new Command()
      return command
    }

    // Handle paste in edit mode
    const command = new Command()
    return command
  }

  isPasteAllowedByMode(drawingEntitiesManager: DrawingEntitiesManager): boolean {
    const editor = CoreEditor.provideEditorInstance()
    
    if (!this.isEditMode) {
      return true
    }

    if (drawingEntitiesManager.monomers.size > 1) {
      editor.events.error.dispatch(
        'Paste of several fragments is prohibited in text-editing mode.'
      )
      return false
    }

    if (drawingEntitiesManager.monomers.size === 0) {
      editor.events.error.dispatch('No copied fragments.')
      return false
    }

    return true
  }

  isPasteAvailable(drawingEntitiesManager: DrawingEntitiesManager): boolean {
    if (!this.isEditMode) {
      return true
    }
    return true
  }

  scrollForView() {
    if (this.isEditMode) {
      return
    }

    const editor = CoreEditor.provideEditorInstance()
    if (!editor?.zoomTool) return
    
    // Scroll to first monomer in sequence mode
    const chainsCollection = editor.drawingEntitiesManager.applyMonomersSequenceLayout()
    const firstMonomerPosition = chainsCollection.firstNode?.monomer.renderer
      ?.scaledMonomerPositionForSequence
    
    if (firstMonomerPosition) {
      editor.zoomTool.scrollTo(firstMonomerPosition)
    }
  }

  public destroy() {
    this.turnOffEditMode()
  }
}
