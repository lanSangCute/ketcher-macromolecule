/**
 * Snake Mode - Snake-like layout mode
 * Based on ketcher-core/src/application/editor/modes/SnakeMode.ts
 *
 * Features:
 * - Vertical chain arrangement
 * - Automatic line wrapping
 * - Snake-like pattern
 */

import { LayoutMode } from './types'
import { BaseMode } from './BaseMode'
import type { CoreEditor } from '@/composables'
import { Coordinates } from '@/composables'
import { Command, DrawingEntitiesManager, Vec2 } from 'ketcher-core'

export class SnakeMode extends BaseMode {
  constructor(previousMode?: LayoutMode) {
    super('snake-layout-mode', previousMode)
  }

  public initialize(_needRemoveSelection: boolean, _isUndo = false): Command {
    const command = super.initialize()
    const editor = CoreEditor.provideEditorInstance()

    // Prevent layout from being called if turning on snake mode by undo operation
    // because during undo to flex mode if monomers were not moved
    // we need just redraw canvas to apply new bond view style (straight instead of curved)
    const modelChanges = _isUndo
      ? new Command()
      : editor.drawingEntitiesManager.applySnakeLayout(true)

    editor.drawingEntitiesManager.applyFlexLayoutMode()
    command.merge(modelChanges)
    editor.renderersContainer.update(modelChanges)
    command.setUndoOperationReverse()

    if (editor.drawingEntitiesManager.hasMonomers) {
      editor.scrollToTopLeftCorner()
    }

    return command
  }

  getNewNodePosition(): Vec2 {
    const editor = CoreEditor.provideEditorInstance()
    // Get position at the end of the current chain
    return Coordinates.modelToCanvas(
      editor.drawingEntitiesManager.bottomRightMonomerPosition
    )
  }

  scrollForView() {
    const editor = CoreEditor.provideEditorInstance()
    if (!editor?.zoomTool) return
    
    // Scroll to top left corner in snake mode
    editor.scrollToTopLeftCorner()
  }

  applyAdditionalPasteOperations(
    mergedDrawingEntities: DrawingEntitiesManager
  ): Command {
    const command = new Command()
    const editor = CoreEditor.provideEditorInstance()

    // Reinitialize mode after paste
    command.merge(
      editor.drawingEntitiesManager.selectDrawingEntities(
        mergedDrawingEntities.allEntitiesArray
      )
    )

    return command
  }

  isPasteAllowedByMode(): boolean {
    return true
  }

  isPasteAvailable(): boolean {
    return true
  }
}
