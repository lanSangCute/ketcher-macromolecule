/**
 * Flex Mode - Free-form layout mode
 * Based on ketcher-core/src/application/editor/modes/FlexMode.ts
 *
 * Features:
 * - Free drag and drop of monomers
 * - Automatic bond connection
 * - Free positioning
 */

import { LayoutMode } from './types'
import { BaseMode } from './BaseMode'
import type { CoreEditor } from '@/composables'
import { Coordinates } from '@/composables'
import { Command, DrawingEntitiesManager, Vec2 } from 'ketcher-core'

export class FlexMode extends BaseMode {
  constructor(previousMode?: LayoutMode) {
    super('flex-layout-mode', previousMode)
  }

  initialize() {
    const command = super.initialize()
    const editor = CoreEditor.provideEditorInstance()

    // Apply flex layout mode to all drawing entities
    const modelChanges =
      editor.drawingEntitiesManager.applyFlexLayoutMode(true)

    command.merge(editor.drawingEntitiesManager.recalculateCanvasMatrix())

    editor.renderersContainer.update(modelChanges)

    return command
  }

  getNewNodePosition(): Vec2 {
    const editor = CoreEditor.provideEditorInstance()
    // Get position from last cursor position on canvas
    return Coordinates.canvasToModel(editor.lastCursorPositionOfCanvas)
  }

  applyAdditionalPasteOperations(
    mergedDrawingEntities: DrawingEntitiesManager
  ): Command {
    const command = new Command()
    const editor = CoreEditor.provideEditorInstance()

    // Recalculate antisense chains
    editor.drawingEntitiesManager.recalculateAntisenseChains()
    
    // Select the newly pasted entities
    command.merge(
      editor.drawingEntitiesManager.selectDrawingEntities(
        mergedDrawingEntities.allEntitiesArray
      )
    )

    // If there are antisense chains, apply snake layout
    if (!editor.drawingEntitiesManager.hasAntisenseChains) {
      return command
    }

    command.merge(
      editor.drawingEntitiesManager.applySnakeLayout(true, true, true)
    )

    command.setUndoOperationsByPriority()

    return command
  }

  isPasteAllowedByMode(): boolean {
    return true
  }

  isPasteAvailable(): boolean {
    return true
  }

  scrollForView(): void {
    // Flex mode does not implement automatic scroll for view
  }
}
