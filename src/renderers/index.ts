/**
 * Renderers module exports
 *
 * Provides all renderer classes, canvas management,
 * and utilities for SVG rendering in the macromolecule editor.
 */

// Base renderers
export { BaseRenderer, DEFAULT_RENDER_THEME } from './base/BaseRenderer'
export type {
  IBaseRenderer,
  D3SvgElementSelection,
  RenderTheme,
} from './base/BaseRenderer'

export {
  BaseMonomerRenderer,
  MONOMER_CSS_CLASS,
  SELECTION_CIRCLE_RADIUS,
} from './base/BaseMonomerRenderer'
export type { AttachmentPointName } from './base/BaseMonomerRenderer'

// Monomer renderers
export { PeptideRenderer } from './monomers/PeptideRenderer'
export { RNABaseRenderer } from './monomers/RNABaseRenderer'
export { SugarRenderer } from './monomers/SugarRenderer'
export { PhosphateRenderer } from './monomers/PhosphateRenderer'

// Bond renderers
export { PolymerBondRenderer, CORNER_LENGTH } from './bonds/PolymerBondRenderer'
export { HydrogenBondRenderer } from './bonds/HydrogenBondRenderer'

// Canvas management
export {
  SvgCanvas,
  MONOMER_SYMBOLS_IDS,
  UNRESOLVED_MONOMER_COLOR,
  CANVAS_SELECTOR,
  DRAWN_STRUCTURES_SELECTOR,
} from './canvas/SvgCanvas'
export type { D3SvgElementSelection as CanvasD3SvgElementSelection } from './canvas/SvgCanvas'

// Zoom and pan
export {
  ZoomPan,
  MIN_ZOOM,
  MAX_ZOOM,
  DEFAULT_ZOOM,
  ZOOM_STEP,
} from './canvas/ZoomPan'

// Ruler
export {
  Ruler,
  RULER_HEIGHT,
  RULER_TICK_INTERVAL,
  RULER_MAJOR_TICK_INTERVAL,
} from './canvas/Ruler'

// Renderer manager
export {
  RendererManager,
  EntityType,
  getEntityTypeFromMonomerClass,
} from './RendererManager'
export type { RendererFactory } from './RendererManager'