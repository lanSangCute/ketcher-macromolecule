/**
 * Base Mode - Abstract base class for all layout modes
 * Based on ketcher-core/src/application/editor/modes/BaseMode.ts
 */

import { LayoutMode, LayoutModeType } from './types'
import type { CoreEditor } from '@/composables'
import { Command } from 'ketcher-core'
import { DrawingEntitiesManager } from 'ketcher-core'

export abstract class BaseMode {
  private _pasteIsInProgress = false

  protected constructor(
    public modeName: LayoutMode,
    public previousMode: LayoutMode = LayoutModeType.Flex
  ) {}

  private changeMode(editor: CoreEditor, modeName: LayoutMode, isUndo = false) {
    editor.events.layoutModeChange.dispatch(modeName)
    // Mode switching is handled by the editor
    editor.mode.destroy()
    // Mode will be re-initialized by the editor
  }

  public initialize(
    needRemoveSelection = true,
    _isUndo = false,
    _needReArrangeChains = false
  ): Command {
    const command = new Command()
    const editor = CoreEditor.provideEditorInstance()

    if (needRemoveSelection) {
      editor.events.selectSelectionTool.dispatch()
    }

    return command
  }

  async onKeyDown(event: KeyboardEvent) {
    await new Promise<void>((resolve) => {
      setTimeout(() => {
        const editor = CoreEditor.provideEditorInstance()
        if (!this.checkIfTargetIsInput(event)) {
          // Keyboard shortcuts are handled by the editor
        }
        editor.events.mouseLeaveSequenceItem.dispatch()
        resolve()
      }, 0)
    })
  }

  get keyboardEventHandlers(): Record<string, any> {
    return {}
  }

  abstract getNewNodePosition(): any

  abstract applyAdditionalPasteOperations(
    _drawingEntitiesManager: DrawingEntitiesManager
  ): Command

  abstract isPasteAllowedByMode(
    drawingEntitiesManager: DrawingEntitiesManager
  ): boolean

  abstract isPasteAvailable(
    drawingEntitiesManager: DrawingEntitiesManager
  ): boolean

  abstract scrollForView(): void

  onCopy(event?: ClipboardEvent) {
    if (event && this.checkIfTargetIsInput(event)) {
      return
    }
    // Copy is handled by ketcher-core
  }

  onCut(event?: ClipboardEvent) {
    if (event && this.checkIfTargetIsInput(event)) {
      return
    }
    const editor = CoreEditor.provideEditorInstance()

    if (editor.drawingEntitiesManager.selectedEntities.length === 0) {
      return
    }

    this.onCopy(event)
    editor.events.deleteSelectedStructure.dispatch()

    if (event) {
      event.preventDefault()
    }
  }

  async onPaste(event?: ClipboardEvent) {
    if (event && this.checkIfTargetIsInput(event)) {
      return
    }
    const editor = CoreEditor.provideEditorInstance()
    const isCanvasEmptyBeforePaste =
      !editor.drawingEntitiesManager.hasDrawingEntities

    if (this._pasteIsInProgress) return
    this._pasteIsInProgress = true

    try {
      // Paste is handled by ketcher-core
      if (!isCanvasEmptyBeforePaste) {
        return
      }
      editor.zoomToStructuresIfNeeded()
    } finally {
      this._pasteIsInProgress = false
    }
  }

  protected checkIfTargetIsInput(event: Event): boolean {
    return (
      event.target instanceof HTMLElement &&
      (event.target.nodeName === 'INPUT' ||
        event.target.nodeName === 'TEXTAREA' ||
        (event.target as HTMLElement).contentEditable === 'true')
    )
  }

  public destroy(): void {
    // intentional no-op: default base implementation
  }
}
