/**
 * SvgCanvas - SVG canvas management class
 *
 * Manages the SVG element creation, destruction, and provides
 * defs definitions (symbols, gradients, etc.)
 */

import { select, Selection } from 'd3'

export type D3SvgElementSelection<
  ElementType extends SVGElement,
  Datum,
> = Selection<ElementType, Datum, any, any>

/**
 * SVG Canvas constants
 */
export const CANVAS_SELECTOR = 'svg.editor-canvas'
export const DRAWN_STRUCTURES_SELECTOR = 'g.drawn-structures'
export const DEFS_SELECTOR = 'defs'

/**
 * Monomer symbol IDs
 */
export const MONOMER_SYMBOLS_IDS = {
  PEPTIDE: {
    hover: '#peptide-hover',
    body: '#peptide',
    autochainPreview: '#peptide-autochain-preview',
  },
  CHEM: {
    hover: '#chem-selection',
    body: '#chem',
    autochainPreview: '#chem-autochain-preview',
  },
  SUGAR: {
    hover: '#sugar-selection',
    body: '#sugar',
    variant: '#sugar-variant',
    autochainPreview: '#sugar-autochain-preview',
  },
  BASE: {
    hover: '#rna-base-selection',
    body: '#rna-base',
    variant: '#rna-base-variant',
    autochainPreview: '#rna-base-autochain-preview',
  },
  PHOSPHATE: {
    hover: '#phosphate-selection',
    body: '#phosphate',
    variant: '#phosphate-variant',
    autochainPreview: '#phosphate-autochain-preview',
  },
  NUCLEOTIDE: {
    hover: '#nucleotide-hover',
    body: '#nucleotide',
    autochainPreview: '#nucleotide-autochain-preview',
  },
}

export const UNRESOLVED_MONOMER_COLOR = '#585858'

/**
 * SvgCanvas class - manages the SVG canvas for rendering
 */
export class SvgCanvas {
  private wrapperElement: D3SvgElementSelection<SVGSVGElement, void>
  private drawnStructuresElement: D3SvgElementSelection<SVGGElement, void>
  private defsElement: D3SvgElementSelection<SVGDefsElement, void>
  private rootSvg: SVGSVGElement

  constructor(svgElement: SVGSVGElement) {
    this.rootSvg = svgElement
    this.wrapperElement = select(svgElement) as D3SvgElementSelection<SVGSVGElement, void>

    // Find or create drawn-structures group
    const existingDrawnStructures = this.wrapperElement.select(DRAWN_STRUCTURES_SELECTOR)
    if (existingDrawnStructures.empty()) {
      this.drawnStructuresElement = this.wrapperElement
        .append('g')
        .attr('class', 'drawn-structures')
        .attr('data-testid', 'drawn-structures') as unknown as D3SvgElementSelection<SVGGElement, void>
    } else {
      this.drawnStructuresElement = existingDrawnStructures as unknown as D3SvgElementSelection<SVGGElement, void>
    }

    // Find or create defs
    const existingDefs = this.wrapperElement.select(DEFS_SELECTOR)
    if (existingDefs.empty()) {
      this.defsElement = this.wrapperElement
        .append('defs') as unknown as D3SvgElementSelection<SVGDefsElement, void>
    } else {
      this.defsElement = existingDefs as unknown as D3SvgElementSelection<SVGDefsElement, void>
    }

    // Initialize monomer symbols
    this.initializeMonomerSymbols()
  }

  /**
   * Get the SVG wrapper element
   */
  public getWrapper(): D3SvgElementSelection<SVGSVGElement, void> {
    return this.wrapperElement
  }

  /**
   * Get the drawn structures group
   */
  public getDrawnStructures(): D3SvgElementSelection<SVGGElement, void> {
    return this.drawnStructuresElement
  }

  /**
   * Get the defs element
   */
  public getDefs(): D3SvgElementSelection<SVGDefsElement, void> {
    return this.defsElement
  }

  /**
   * Get the root SVG element
   */
  public getRootSvg(): SVGSVGElement {
    return this.rootSvg
  }

  /**
   * Clear all drawn structures
   */
  public clear(): void {
    this.drawnStructuresElement.selectAll('*').remove()
  }

  /**
   * Initialize monomer symbol definitions
   */
  private initializeMonomerSymbols(): void {
    // Peptide symbol (rounded rectangle)
    this.defsElement
      .append('symbol')
      .attr('id', 'peptide')
      .attr('viewBox', '0 0 20 20')
      .append('rect')
      .attr('x', '0')
      .attr('y', '0')
      .attr('width', '20')
      .attr('height', '20')
      .attr('rx', '4')
      .attr('ry', '4')
      .attr('fill', 'currentColor')
      .attr('data-actual-width', '20')
      .attr('data-actual-height', '20')

    // Peptide hover symbol (larger rounded rectangle with stroke)
    this.defsElement
      .append('symbol')
      .attr('id', 'peptide-hover')
      .attr('viewBox', '0 0 24 24')
      .append('rect')
      .attr('x', '-2')
      .attr('y', '-2')
      .attr('width', '24')
      .attr('height', '24')
      .attr('rx', '6')
      .attr('ry', '6')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '2')

    // Sugar symbol (pentagon shape)
    this.defsElement
      .append('symbol')
      .attr('id', 'sugar')
      .attr('viewBox', '0 0 20 20')
      .append('path')
      .attr('d', 'M10,0 L20,8 L17,20 L3,20 L0,8 Z')
      .attr('fill', 'currentColor')
      .attr('data-actual-width', '20')
      .attr('data-actual-height', '20')

    // Sugar hover symbol
    this.defsElement
      .append('symbol')
      .attr('id', 'sugar-selection')
      .attr('viewBox', '0 0 24 24')
      .append('path')
      .attr('d', 'M12,-2 L24,6 L21,24 L3,24 L0,6 Z')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '2')

    // RNA Base symbol (circle)
    this.defsElement
      .append('symbol')
      .attr('id', 'rna-base')
      .attr('viewBox', '0 0 20 20')
      .append('circle')
      .attr('cx', '10')
      .attr('cy', '10')
      .attr('r', '10')
      .attr('fill', 'currentColor')
      .attr('data-actual-width', '20')
      .attr('data-actual-height', '20')

    // RNA Base hover symbol
    this.defsElement
      .append('symbol')
      .attr('id', 'rna-base-selection')
      .attr('viewBox', '0 0 24 24')
      .append('circle')
      .attr('cx', '12')
      .attr('cy', '12')
      .attr('r', '12')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '2')

    // Phosphate symbol (small circle)
    this.defsElement
      .append('symbol')
      .attr('id', 'phosphate')
      .attr('viewBox', '0 0 12 12')
      .append('circle')
      .attr('cx', '6')
      .attr('cy', '6')
      .attr('r', '6')
      .attr('fill', 'currentColor')
      .attr('data-actual-width', '12')
      .attr('data-actual-height', '12')

    // Phosphate hover symbol
    this.defsElement
      .append('symbol')
      .attr('id', 'phosphate-selection')
      .attr('viewBox', '0 0 16 16')
      .append('circle')
      .attr('cx', '8')
      .attr('cy', '8')
      .attr('r', '8')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '2')

    // Chem symbol (hexagon)
    this.defsElement
      .append('symbol')
      .attr('id', 'chem')
      .attr('viewBox', '0 0 24 24')
      .append('path')
      .attr('d', 'M12,0 L24,6 L24,18 L12,24 L0,18 L0,6 Z')
      .attr('fill', 'currentColor')
      .attr('data-actual-width', '24')
      .attr('data-actual-height', '24')

    // Chem hover symbol
    this.defsElement
      .append('symbol')
      .attr('id', 'chem-selection')
      .attr('viewBox', '0 0 28 28')
      .append('path')
      .attr('d', 'M14,-2 L28,4 L28,20 L14,26 L0,20 L0,4 Z')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '2')

    // Modified backgrounds
    this.defsElement
      .append('symbol')
      .attr('id', 'modified-background')
      .attr('viewBox', '0 0 20 20')
      .append('rect')
      .attr('x', '-3')
      .attr('y', '-3')
      .attr('width', '26')
      .attr('height', '26')
      .attr('rx', '5')
      .attr('ry', '5')
      .attr('fill', '#FFD700')

    this.defsElement
      .append('symbol')
      .attr('id', 'rna-base-modified-background')
      .attr('viewBox', '0 0 20 20')
      .append('circle')
      .attr('cx', '10')
      .attr('cy', '10')
      .attr('r', '13')
      .attr('fill', '#FFD700')

    this.defsElement
      .append('symbol')
      .attr('id', 'sugar-modified-background')
      .attr('viewBox', '0 0 20 20')
      .append('path')
      .attr('d', 'M10,-3 L23,5 L20,23 L0,23 L-3,5 Z')
      .attr('fill', '#FFD700')

    this.defsElement
      .append('symbol')
      .attr('id', 'phosphate-modified-background')
      .attr('viewBox', '0 0 12 12')
      .append('circle')
      .attr('cx', '6')
      .attr('cy', '6')
      .attr('r', '9')
      .attr('fill', '#FFD700')

    // Autochain preview symbols (dashed outline versions)
    this.defsElement
      .append('symbol')
      .attr('id', 'peptide-autochain-preview')
      .attr('viewBox', '0 0 20 20')
      .append('rect')
      .attr('x', '0')
      .attr('y', '0')
      .attr('width', '20')
      .attr('height', '20')
      .attr('rx', '4')
      .attr('ry', '4')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '1')
      .attr('stroke-dasharray', '3,3')

    this.defsElement
      .append('symbol')
      .attr('id', 'sugar-autochain-preview')
      .attr('viewBox', '0 0 20 20')
      .append('path')
      .attr('d', 'M10,0 L20,8 L17,20 L3,20 L0,8 Z')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '1')
      .attr('stroke-dasharray', '3,3')

    this.defsElement
      .append('symbol')
      .attr('id', 'rna-base-autochain-preview')
      .attr('viewBox', '0 0 20 20')
      .append('circle')
      .attr('cx', '10')
      .attr('cy', '10')
      .attr('r', '10')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '1')
      .attr('stroke-dasharray', '3,3')

    this.defsElement
      .append('symbol')
      .attr('id', 'phosphate-autochain-preview')
      .attr('viewBox', '0 0 12 12')
      .append('circle')
      .attr('cx', '6')
      .attr('cy', '6')
      .attr('r', '6')
      .attr('fill', 'none')
      .attr('stroke', '#0097A8')
      .attr('stroke-width', '1')
      .attr('stroke-dasharray', '3,3')

    // Nucleotide symbol (combined sugar-base-phosphate)
    this.defsElement
      .append('symbol')
      .attr('id', 'nucleotide')
      .attr('viewBox', '0 0 40 40')
      .call((g) => {
        g.append('circle')
          .attr('cx', '20')
          .attr('cy', '10')
          .attr('r', '10')
          .attr('fill', 'currentColor')
        g.append('path')
          .attr('d', 'M20,20 L30,28 L27,40 L13,40 L10,28 Z')
          .attr('fill', 'currentColor')
        g.append('circle')
          .attr('cx', '20')
          .attr('cy', '44')
          .attr('r', '6')
          .attr('fill', 'currentColor')
      })
      .attr('data-actual-width', '40')
      .attr('data-actual-height', '50')

    // Nucleotide hover
    this.defsElement
      .append('symbol')
      .attr('id', 'nucleotide-hover')
      .attr('viewBox', '0 0 44 54')
      .call((g) => {
        g.append('circle')
          .attr('cx', '22')
          .attr('cy', '12')
          .attr('r', '12')
          .attr('fill', 'none')
          .attr('stroke', '#0097A8')
          .attr('stroke-width', '2')
        g.append('path')
          .attr('d', 'M22,22 L32,30 L29,42 L15,42 L12,30 Z')
          .attr('fill', 'none')
          .attr('stroke', '#0097A8')
          .attr('stroke-width', '2')
        g.append('circle')
          .attr('cx', '22')
          .attr('cy', '46')
          .attr('r', '8')
          .attr('fill', 'none')
          .attr('stroke', '#0097A8')
          .attr('stroke-width', '2')
      })
  }

  /**
   * Update viewBox for zoom/pan
   */
  public updateViewBox(
    x: number,
    y: number,
    width: number,
    height: number
  ): void {
    this.wrapperElement.attr('viewBox', `${x} ${y} ${width} ${height}`)
  }

  /**
   * Get canvas dimensions
   */
  public getDimensions(): { width: number; height: number } {
    const rect = this.rootSvg.getBoundingClientRect()
    return {
      width: rect.width,
      height: rect.height,
    }
  }

  /**
   * Create a transform group for zoom/pan
   */
  public createZoomGroup(): D3SvgElementSelection<SVGGElement, void> {
    return this.wrapperElement
      .append('g')
      .attr('class', 'zoom-layer')
  }

  /**
   * Apply zoom transform to the zoom group
   */
  public applyZoomTransform(transform: { x: number; y: number; k: number }): void {
    const zoomGroup = this.wrapperElement.select('.zoom-layer')
    if (!zoomGroup.empty()) {
      zoomGroup.attr(
        'transform',
        `translate(${transform.x}, ${transform.y}) scale(${transform.k})`
      )
    }
  }

  /**
   * Destroy the canvas manager
   */
  public destroy(): void {
    // Clean up any dynamic elements
    this.wrapperElement.selectAll('.dynamic-element').remove()
  }
}