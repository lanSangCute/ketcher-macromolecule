/**
 * BaseMonomerRenderer - Base class for monomer renderers
 *
 * Based on ketcher-core/src/application/render/renderers/BaseMonomerRenderer.ts
 */

import { BaseRenderer, type D3SvgElementSelection, type RenderTheme } from './BaseRenderer'
import type { SvgCanvas } from '../canvas/SvgCanvas'
import type { BaseMonomer, DrawingEntity, Vec2 } from '@/types'

// Re-export types needed by subclasses
export type { D3SvgElementSelection, RenderTheme } from './BaseRenderer'

/**
 * Monomer CSS class
 */
export const MONOMER_CSS_CLASS = 'monomer'

/**
 * Selection circle radius
 */
export const SELECTION_CIRCLE_RADIUS = 21

/**
 * Attachment point name type
 */
export type AttachmentPointName = 'R1' | 'R2' | 'R3' | 'R4'

/**
 * Label position cache for performance
 */
const labelPositions: Record<string, { x: number; y: number } | undefined> = {}

/**
 * BaseMonomerRenderer - Abstract base class for rendering monomers
 */
export abstract class BaseMonomerRenderer extends BaseRenderer {
  private selectionCircle?: D3SvgElementSelection<SVGCircleElement, void>
  private selectionBorder?: D3SvgElementSelection<SVGUseElement, void>
  public declare bodyElement?: D3SvgElementSelection<SVGUseElement, this>

  private enumerationElement?: D3SvgElementSelection<SVGTextElement, void>
  public enumeration: number | null = null

  private terminalIndicatorElement?: D3SvgElementSelection<SVGTextElement, void>

  public CHAIN_START_TERMINAL_INDICATOR_TEXT = ''
  public CHAIN_END_TERMINAL_INDICATOR_TEXT = ''

  public readonly monomerSize: { width: number; height: number }

  protected constructor(
    public monomer: BaseMonomer,
    canvas: SvgCanvas,
    private readonly monomerHoveredElementId: string,
    public monomerSymbolElementId: string,
    protected readonly scale?: number
  ) {
    super(monomer as DrawingEntity, canvas)
    this.monomerSize = this.getMonomerSize()
  }

  /**
   * Get monomer size based on symbol element
   */
  private getMonomerSize(): { width: number; height: number } {
    // Default monomer sizes based on type
    const symbolId = this.monomerSymbolElementId
    if (symbolId.includes('peptide')) {
      return { width: 20, height: 20 }
    } else if (symbolId.includes('sugar')) {
      return { width: 20, height: 20 }
    } else if (symbolId.includes('rna-base')) {
      return { width: 20, height: 20 }
    } else if (symbolId.includes('phosphate')) {
      return { width: 12, height: 12 }
    } else if (symbolId.includes('chem')) {
      return { width: 24, height: 24 }
    } else if (symbolId.includes('nucleotide')) {
      return { width: 40, height: 50 }
    }
    return { width: 20, height: 20 }
  }

  /**
   * Check if renderer is selectable
   */
  public static isSelectable(): boolean {
    return true
  }

  /**
   * Get selection circle radius
   */
  public static get selectionCircleRadius(): number {
    return SELECTION_CIRCLE_RADIUS
  }

  /**
   * Get monomer center position
   */
  public get center(): Vec2 {
    return {
      x: this.scaledMonomerPosition.x + this.monomerSize.width / 2,
      y: this.scaledMonomerPosition.y + this.monomerSize.height / 2,
    }
  }

  /**
   * Get text color based on monomer type
   */
  public get textColor(): string {
    const WHITE = 'white'
    const colorsMap: Record<string, string> = {
      D: WHITE,
      F: WHITE,
      K: WHITE,
      Q: WHITE,
      R: WHITE,
      W: WHITE,
      Y: WHITE,
    }
    const code = this.monomer.props?.MonomerNaturalAnalogCode || 'X'
    return colorsMap[code] ?? 'black'
  }

  /**
   * Get monomer color from theme
   */
  protected getMonomerColor(theme: RenderTheme): string {
    const code = this.monomer.props?.MonomerNaturalAnalogCode || 'X'
    return theme.monomer.color[code]?.regular ?? theme.monomer.color.X.regular
  }

  /**
   * Get peptide color from theme
   */
  protected getPeptideColor(theme: RenderTheme): string {
    const code = this.monomer.props?.MonomerNaturalAnalogCode
    const peptideColor = code ? theme.peptide.color[code]?.regular : undefined
    return peptideColor ?? this.getMonomerColor(theme)
  }

  /**
   * Get scaled monomer position (convert from angstroms to pixels)
   */
  public get scaledMonomerPosition(): Vec2 {
    // Scale position based on zoom level
    const zoomLevel = 1 // Default zoom level
    const monomerPositionInPixels = {
      x: this.monomer.position.x * zoomLevel,
      y: this.monomer.position.y * zoomLevel,
    }

    return {
      x: monomerPositionInPixels.x - this.monomerSize.width / 2,
      y: monomerPositionInPixels.y - this.monomerSize.height / 2,
    }
  }

  /**
   * Get scaled position (alias for scaledMonomerPosition)
   */
  public get scaledPosition(): Vec2 {
    return this.scaledMonomerPosition
  }

  /**
   * Append root element for monomer
   */
  protected appendRootElement(
    canvas: D3SvgElementSelection<SVGSVGElement, void> | D3SvgElementSelection<SVGGElement, void>
  ): D3SvgElementSelection<SVGGElement, void> {
    const monomerTypeAttribute = this.monomer.props?.MonomerClass || ''

    const rootElement = canvas
      .append('g')
      .data([this as unknown as void])
      .attr('class', MONOMER_CSS_CLASS)
      .attr('transition', 'transform 0.2s')
      .attr('data-testid', 'monomer')
      .attr('data-monomertype', monomerTypeAttribute)
      .attr('data-monomeralias', this.monomer.label)
      .attr('data-monomerid', this.monomer.id)
      .attr(
        'data-naturalAnalogue',
        this.monomer.props?.MonomerNaturalAnalogCode ?? ''
      )
      .attr(
        'transform',
        `translate(${this.scaledMonomerPosition.x}, ${this.scaledMonomerPosition.y}) scale(${this.scale ?? 1})`
      ) as D3SvgElementSelection<SVGGElement, void>

    return rootElement
  }

  /**
   * Append label text to monomer
   */
  protected appendLabel(rootElement: D3SvgElementSelection<SVGGElement, void>): void {
    const fontSize = 6
    const textElement = rootElement
      .append('text')
      .text(this.monomer.label)
      .attr('fill', this.textColor)
      .attr('font-size', `${fontSize}px`)
      .attr('line-height', `${fontSize}px`)
      .attr('font-weight', '700')
      .style('cursor', 'pointer')
      .style('user-select', 'none')
      .attr('pointer-events', 'none')

    // Cache label position for reuse
    const monomerUniqueKey = this.monomer.label + (this.monomer.props?.MonomerClass || '')

    if (!labelPositions[monomerUniqueKey]) {
      // Calculate label position to center it
      const textBBox = (textElement.node() as SVGTextElement)?.getBBox()
      if (textBBox) {
        labelPositions[monomerUniqueKey] = {
          x: this.width / 2 - textBBox.width / 2,
          y: this.height / 2,
        }
      }
    }

    const cachedPosition = labelPositions[monomerUniqueKey]
    if (cachedPosition) {
      textElement.attr('x', cachedPosition.x).attr('y', cachedPosition.y)
    }

    if (this.scale && this.scale !== 1) {
      labelPositions[monomerUniqueKey] = undefined
    }
  }

  /**
   * Set label visibility
   */
  public setLabelVisibility(isVisible: boolean): void {
    this.rootElement?.select('text').style('opacity', isVisible ? '1' : '0')
  }

  /**
   * Append hover element
   */
  public appendHover(
    hoverAreaElement: D3SvgElementSelection<SVGGElement, void> | undefined
  ): D3SvgElementSelection<SVGUseElement, void> | void {
    if (!hoverAreaElement) return

    let cursor = 'default'

    if (this.hoverElement) this.hoverElement.remove()

    return hoverAreaElement
      .style('cursor', cursor)
      .append('use')
      .attr('href', this.monomerHoveredElementId)
      .attr('pointer-events', 'none')
      .attr('class', 'dynamic-element')
  }

  /**
   * Remove hover element
   */
  public removeHover(): void {
    if (!this.hoverElement) return
    this.hoverElement.remove()
  }

  /**
   * Append selection circle
   */
  public appendSelection(): void {
    if (this.selectionCircle) {
      this.selectionCircle
        .attr('cx', this.center.x)
        .attr('cy', this.center.y)
    } else {
      this.selectionCircle = this.canvas
        .insert('circle', ':first-child')
        .attr('r', `${SELECTION_CIRCLE_RADIUS}px`)
        .attr('opacity', '0.7')
        .attr('cx', this.center.x)
        .attr('cy', this.center.y)
        .attr('fill', '#57FF8F')
        .attr('class', 'dynamic-element')
    }
  }

  /**
   * Remove selection elements
   */
  public removeSelection(): void {
    this.selectionCircle?.remove()
    this.selectionBorder?.remove()
    this.selectionCircle = undefined
    this.selectionBorder = undefined
  }

  /**
   * Abstract method to append body element
   */
  protected abstract appendBody(
    rootElement: D3SvgElementSelection<SVGGElement, void>,
    theme?: RenderTheme
  ): D3SvgElementSelection<SVGUseElement, this>

  /**
   * Append hover area element
   */
  protected appendHoverAreaElement(): void {
    this.hoverAreaElement = this.rootElement
  }

  /**
   * Append event handlers
   */
  private appendEvents(): void {
    if (!this.bodyElement) return

    this.bodyElement
      .on('mouseover', (event: MouseEvent) => {
        this.handleMouseOver(event)
      })
      .on('mousemove', (event: MouseEvent) => {
        this.handleMouseMove(event)
      })
      .on('mouseleave', (event: MouseEvent) => {
        this.handleMouseLeave(event)
      })
      .on('mouseup', (event: MouseEvent) => {
        this.handleMouseUp(event)
      })
  }

  /**
   * Handle mouse over event
   */
  protected handleMouseOver(_event: MouseEvent): void {
    this.drawingEntity.hovered = true
    this.redrawHover()
  }

  /**
   * Handle mouse move event
   */
  protected handleMouseMove(_event: MouseEvent): void {
    // Default implementation - can be overridden
  }

  /**
   * Handle mouse leave event
   */
  protected handleMouseLeave(_event: MouseEvent): void {
    this.drawingEntity.hovered = false
    this.redrawHover()
  }

  /**
   * Handle mouse up event
   */
  protected handleMouseUp(_event: MouseEvent): void {
    // Default implementation - can be overridden
  }

  /**
   * Get enumeration element position
   */
  public abstract get enumerationElementPosition(): { x: number; y: number } | void

  /**
   * Get beginning (terminal) element position
   */
  public abstract get beginningElementPosition(): { x: number; y: number } | void

  /**
   * Set enumeration number
   */
  public setEnumeration(enumeration: number | null): void {
    this.enumeration = enumeration
  }

  /**
   * Append enumeration text
   */
  protected appendEnumeration(): void {
    if (!this.rootElement || !this.enumerationElementPosition) return

    this.enumerationElement = this.rootElement
      .append('text')
      .attr('direction', 'rtl')
      .attr('fill', '#7C7C7F')
      .attr('font-size', '6px')
      .attr('line-height', '7px')
      .attr('font-weight', '500')
      .attr('text-align', 'right')
      .attr('style', 'user-select: none;')
      .attr('x', this.enumerationElementPosition.x)
      .attr('y', this.enumerationElementPosition.y)
      .text(this.enumeration)
  }

  /**
   * Redraw enumeration text
   */
  public redrawEnumeration(needToDrawTerminalIndicator: boolean): void {
    this.redrawChainTerminalIndicator(needToDrawTerminalIndicator)

    if (!this.enumerationElement) return

    this.enumerationElement.text(this.enumeration)
  }

  /**
   * Redraw chain terminal indicator (N/C or 5'/3')
   */
  public redrawChainTerminalIndicator(needToDraw: boolean): void {
    if (
      !this.rootElement ||
      !this.CHAIN_START_TERMINAL_INDICATOR_TEXT ||
      !this.beginningElementPosition
    ) {
      return
    }

    this.terminalIndicatorElement?.remove()

    if (!needToDraw) return

    this.terminalIndicatorElement = this.rootElement
      .append('text')
      .attr('direction', 'rtl')
      .attr('fill', '#0097A8')
      .attr('font-size', '6px')
      .attr('line-height', '7px')
      .attr('font-weight', '700')
      .attr('text-align', 'right')
      .attr('style', 'user-select: none;')
      .attr('x', this.beginningElementPosition.x)
      .attr('y', this.beginningElementPosition.y)
      .text(this.CHAIN_START_TERMINAL_INDICATOR_TEXT)
  }

  /**
   * Get modification configuration
   */
  protected abstract get modificationConfig(): { backgroundId: string; requiresFill?: boolean } | undefined

  /**
   * Draw modification indicator
   */
  protected drawModification(): void {
    const config = this.modificationConfig
    const DARK_COLOR = '#333333'
    const LIGHT_COLOR = 'white'

    if (config && this.monomer.isModification) {
      let fillColor: string | undefined

      if (config.requiresFill) {
        const isTextColorDark = this.textColor === DARK_COLOR
        fillColor = isTextColorDark ? LIGHT_COLOR : DARK_COLOR
      }

      const useElement = this.rootElement
        ?.append('use')
        .attr('xlink:href', config.backgroundId)
        .attr('pointer-events', 'none')
        .attr('class', 'modification-background')

      if (fillColor) {
        useElement?.attr('fill', fillColor)
      }
    }
  }

  /**
   * Show the monomer on canvas
   */
  public show(theme?: RenderTheme): void {
    const effectiveTheme = theme ?? this.getDefaultTheme()

    this.rootElement =
      this.rootElement ?? this.appendRootElement(this.scale ? this.canvasWrapper : this.canvas)
    this.bodyElement = this.appendBody(this.rootElement, effectiveTheme)
    this.appendEvents()
    this.drawModification()
    this.appendLabel(this.rootElement)
    this.appendHoverAreaElement()

    if (this.monomer.selected) {
      this.drawSelection()
    }
  }

  /**
   * Draw selection highlight
   */
  public drawSelection(): void {
    if (!this.rootElement) return

    if (this.monomer.selected) {
      this.appendSelection()
      this.raiseElement()
    } else {
      this.removeSelection()
    }
  }

  /**
   * Raise element to front
   */
  private raiseElement(): void {
    this.selectionCircle?.raise()
    this.rootElement?.raise()
  }

  /**
   * Move selection
   */
  public moveSelection(): void {
    this.appendSelection()
    this.move()
  }

  /**
   * Move the monomer element
   */
  public move(): void {
    this.rootElement?.attr(
      'transform',
      `translate(${this.scaledMonomerPosition.x}, ${this.scaledMonomerPosition.y}) scale(${this.scale ?? 1})`
    )
  }

  /**
   * Remove the monomer from canvas
   */
  public remove(): void {
    this.rootElement?.remove()
    this.rootElement = undefined
    this.removeSelection()
  }

  /**
   * Get default theme
   */
  protected getDefaultTheme(): RenderTheme {
    return {
      monomer: {
        color: {
          // Amino acids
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
          R: { regular: '#6464FF' },  // Arginine
          S: { regular: '#FFFF64' },
          T: { regular: '#64FFFF' },
          U: { regular: '#C8C8C8' },
          V: { regular: '#C8C8C8' },
          W: { regular: '#C8F0C8' },
          Y: { regular: '#FFFF64' },
          X: { regular: '#C8C8C8' },
          // RNA/DNA specific (use unique keys)
          dR: { regular: '#14DC64' },
          Ribose: { regular: '#14DC64' },
          Phosphate: { regular: '#DC143C' },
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
  }
}