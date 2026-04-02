/**
 * BaseRenderer - Abstract base class for all renderers
 *
 * Based on ketcher-core/src/application/render/renderers/BaseRenderer.ts
 */

import type { Selection } from 'd3'
import type { DrawingEntity, Vec2 } from '@/types'
import type { SvgCanvas } from '../canvas/SvgCanvas'

/**
 * D3 SVG element selection type
 * Using more flexible type to avoid D3 type compatibility issues
 */
export type D3SvgElementSelection<
  ElementType extends SVGElement,
  Datum,
> = Selection<ElementType, Datum, any, any>

/**
 * Interface for base renderer
 */
export interface IBaseRenderer {
  show(theme?: RenderTheme): void
  remove(): void
}

/**
 * Theme configuration for rendering
 */
export interface RenderTheme {
  monomer: {
    color: Record<string, { regular: string }>
  }
  peptide: {
    color: Record<string, { regular: string }>
  }
  bond: {
    color: string
    hoverColor: string
    selectionColor: string
  }
}

/**
 * Default render theme
 */
export const DEFAULT_RENDER_THEME: RenderTheme = {
  monomer: {
    color: {
      // Amino acids
      A: { regular: '#C8C8C8' },
      C: { regular: '#E8E8E8' },
      D: { regular: '#DC143C' },
      E: { regular: '#DC143C' },
      F: { regular: '#F0F0F0' },
      G: { regular: '#C8C8C8' },
      H: { regular: '#87CEEB' },
      I: { regular: '#C8C8C8' },
      K: { regular: '#1464DC' },
      L: { regular: '#C8C8C8' },
      M: { regular: '#C8C8C8' },
      N: { regular: '#14DC64' },
      O: { regular: '#C8C8C8' },
      Q: { regular: '#14DC64' },
      S: { regular: '#14DC64' },
      T: { regular: '#14DC64' },
      U: { regular: '#C8C8C8' },
      V: { regular: '#C8C8C8' },
      W: { regular: '#F0F0F0' },
      Y: { regular: '#F0F0F0' },
      X: { regular: '#C8C8C8' },
      // RNA/DNA parts - use unique keys
      R: { regular: '#14DC64' },      // Ribose (R is also Arginine, but we use for RNA sugar here)
      dR: { regular: '#14DC64' },     // Deoxyribose
      Phosphate: { regular: '#DC143C' }, // Phosphate (renamed from P to avoid conflict)
    },
  },
  peptide: {
    color: {
      A: { regular: '#C8C8C8' },
      C: { regular: '#FFFF99' },
      D: { regular: '#FF6464' },
      E: { regular: '#FF6464' },
      F: { regular: '#F0F0F0' },
      G: { regular: '#FFFFFF' },
      H: { regular: '#64FFFF' },
      I: { regular: '#C8C8C8' },
      K: { regular: '#6464FF' },
      L: { regular: '#C8C8C8' },
      M: { regular: '#C8FFFF' },
      N: { regular: '#64FF64' },
      O: { regular: '#C8C8C8' },
      P: { regular: '#F0C8F0' },
      Q: { regular: '#64FF64' },
      R: { regular: '#6464FF' },
      S: { regular: '#FFFF64' },
      T: { regular: '#64FFFF' },
      U: { regular: '#C8C8C8' },
      V: { regular: '#C8C8C8' },
      W: { regular: '#C8F0C8' },
      Y: { regular: '#FFFF64' },
      X: { regular: '#C8C8C8' },
    },
  },
  bond: {
    color: '#333333',
    hoverColor: '#0097A8',
    selectionColor: '#57FF8F',
  },
}

/**
 * BaseRenderer - Abstract base class for all SVG renderers
 * Provides common functionality for rendering drawing entities on SVG canvas
 */
export abstract class BaseRenderer implements IBaseRenderer {
  protected rootElement?: D3SvgElementSelection<SVGGElement, void>

  public bodyElement?:
    | D3SvgElementSelection<SVGUseElement, this>
    | D3SvgElementSelection<SVGLineElement, this>
    | D3SvgElementSelection<SVGPathElement, this>
    | D3SvgElementSelection<SVGCircleElement, this>

  protected hoverElement?:
    | D3SvgElementSelection<SVGUseElement, void>
    | D3SvgElementSelection<SVGGElement, void>
    | D3SvgElementSelection<SVGCircleElement, void>
    | D3SvgElementSelection<SVGRectElement, void>
    | D3SvgElementSelection<SVGPathElement, void>

  protected hoverAreaElement?:
    | D3SvgElementSelection<SVGGElement, void>
    | D3SvgElementSelection<SVGPathElement, void>
    | D3SvgElementSelection<SVGRectElement, void>
    | D3SvgElementSelection<SVGLineElement, void>

  protected hoverCircleAreaElement?: D3SvgElementSelection<SVGCircleElement, void>

  protected svgCanvas: SvgCanvas

  protected constructor(
    public drawingEntity: DrawingEntity,
    canvas: SvgCanvas
  ) {
    this.svgCanvas = canvas
  }

  /**
   * Get the root element bounding box
   */
  public get rootBBox(): DOMRect | undefined {
    const rootNode = this.rootElement?.node()
    if (!rootNode) return undefined
    return rootNode.getBBox()
  }

  /**
   * Get the root element bounding client rect
   */
  public get rootBoundingClientRect(): DOMRect | undefined {
    const rootNode = this.rootElement?.node()
    if (!rootNode) return undefined
    return rootNode.getBoundingClientRect()
  }

  /**
   * Get the width of the rendered element
   */
  public get width(): number {
    return this.rootBBox?.width ?? 0
  }

  /**
   * Get the height of the rendered element
   */
  public get height(): number {
    return this.rootBBox?.height ?? 0
  }

  /**
   * Get the x position of the rendered element
   */
  public get x(): number {
    return this.rootBBox?.x ?? 0
  }

  /**
   * Get the y position of the rendered element
   */
  public get y(): number {
    return this.rootBBox?.y ?? 0
  }

  /**
   * Selection points for selection tools
   */
  public get selectionPoints(): Vec2[] | undefined {
    return undefined
  }

  /**
   * Abstract method to show the element
   */
  public abstract show(theme?: RenderTheme, force?: boolean): void

  /**
   * Abstract method to draw selection highlight
   */
  public abstract drawSelection(): void

  /**
   * Abstract method to move selection
   */
  public abstract moveSelection(): void

  /**
   * Abstract method to append hover element
   */
  protected abstract appendHover(
    hoverArea: D3SvgElementSelection<SVGGElement, void> | undefined
  ):
    | D3SvgElementSelection<SVGUseElement, void>
    | D3SvgElementSelection<SVGCircleElement, void>
    | D3SvgElementSelection<SVGRectElement, void>
    | D3SvgElementSelection<SVGPathElement, void>
    | void

  /**
   * Abstract method to remove hover element
   */
  protected abstract removeHover(): void

  /**
   * Abstract method to append hover area element
   */
  protected abstract appendHoverAreaElement(): void

  /**
   * Remove the rendered element from the canvas
   */
  public remove(): void {
    this.rootElement?.remove()
    this.rootElement = undefined
  }

  /**
   * Redraw hover state based on entity hovered status
   */
  public redrawHover(): void {
    if (this.drawingEntity.hovered) {
      const hoverElement = this.appendHover(this.hoverAreaElement as D3SvgElementSelection<SVGGElement, void> | undefined)
      if (hoverElement) {
        this.hoverElement = hoverElement
      }
    } else {
      this.removeHover()
      this.hoverElement = undefined
    }
  }

  /**
   * Set visibility of the rendered element
   */
  public setVisibility(isVisible: boolean): void {
    this.rootElement?.style('opacity', isVisible ? '1' : '0')
  }

  /**
   * Move the element - can be overridden by subclasses
   */
  public move(): void {
    // Default no-op implementation
  }

  /**
   * Get the canvas wrapper SVG element
   */
  protected get canvasWrapper(): D3SvgElementSelection<SVGSVGElement, void> {
    return this.svgCanvas.getWrapper()
  }

  /**
   * Get the canvas drawing group element
   */
  protected get canvas(): D3SvgElementSelection<SVGGElement, void> {
    return this.svgCanvas.getDrawnStructures()
  }
}