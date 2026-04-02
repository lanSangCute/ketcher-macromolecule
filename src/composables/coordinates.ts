/**
 * Coordinates Helper - Convert between canvas and model coordinates
 * Based on ketcher-core application/editor/internal.ts
 */

import { Vec2 } from 'ketcher-core'
import type { CoreEditor } from './useCoreEditor'

export const Coordinates = {
  /**
   * Convert canvas coordinates to model coordinates
   */
  canvasToModel(canvasPoint: Vec2 | { x: number; y: number }): Vec2 {
    const editor = CoreEditor.provideEditorInstance()
    if (!editor) {
      return new Vec2(canvasPoint.x, canvasPoint.y)
    }

    const zoom = editor.zoomTool?.instance
    if (!zoom) {
      return new Vec2(canvasPoint.x, canvasPoint.y)
    }

    // Apply zoom and pan transformation
    const modelPoint = zoom.transform?.invert([canvasPoint.x, canvasPoint.y])
    return modelPoint ? new Vec2(modelPoint[0], modelPoint[1]) : new Vec2(canvasPoint.x, canvasPoint.y)
  },

  /**
   * Convert model coordinates to canvas coordinates
   */
  modelToCanvas(modelPoint: Vec2 | { x: number; y: number }): Vec2 {
    const editor = CoreEditor.provideEditorInstance()
    if (!editor) {
      return new Vec2(modelPoint.x, modelPoint.y)
    }

    const zoom = editor.zoomTool?.instance
    if (!zoom) {
      return new Vec2(modelPoint.x, modelPoint.y)
    }

    // Apply zoom and pan transformation
    const canvasPoint = zoom.transform?.apply([modelPoint.x, modelPoint.y])
    return canvasPoint ? new Vec2(canvasPoint[0], canvasPoint[1]) : new Vec2(modelPoint.x, modelPoint.y)
  }
}
