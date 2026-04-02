/**
 * PolymerBondRenderer - Renderer for polymer bonds between monomers
 *
 * Based on ketcher-core/src/application/render/renderers/PolymerBondRenderer/FlexModePolymerBondRenderer.ts
 * Supports both Flex mode and Snake mode rendering
 */

import { BaseRenderer, type D3SvgElementSelection, type RenderTheme } from '../base/BaseRenderer'
import type { SvgCanvas } from '../canvas/SvgCanvas'
import type { PolymerBond, DrawingEntity, Vec2 } from '@/types'

/**
 * Corner length for enveloping bonds
 */
export const CORNER_LENGTH = 5

/**
 * PolymerBondRenderer - Renders polymer bonds between monomers
 */
export class PolymerBondRenderer extends BaseRenderer {
  private selectionElement?: D3SvgElementSelection<SVGPathElement, void>
  private previousStateOfIsMonomersOnSameHorizontalLine = false
  private path = ''
  public declare bodyElement?: D3SvgElementSelection<SVGPathElement, this>

  /**
   * Flag for snake mode
   */
  public isSnake = false

  constructor(public readonly polymerBond: PolymerBond, canvas: SvgCanvas) {
    super(polymerBond as DrawingEntity, canvas)
    this.isSnake = polymerBond.mode === 'snake'
  }

  /**
   * Get scaled positions for bond start and end
   */
  private get scaledPosition(): { startPosition: Vec2; endPosition: Vec2 } {
    // Convert from model coordinates to screen coordinates
    const scale = 1 // Default zoom level

    return {
      startPosition: {
        x: this.polymerBond.startPosition.x * scale,
        y: this.polymerBond.startPosition.y * scale,
      },
      endPosition: {
        x: this.polymerBond.endPosition.x * scale,
        y: this.polymerBond.endPosition.y * scale,
      },
    }
  }

  /**
   * Move selection
   */
  public moveSelection(): void {
    if (
      this.previousStateOfIsMonomersOnSameHorizontalLine !==
      this.polymerBond.isHorizontal
    ) {
      this.remove()
      this.show()
    } else {
      this.moveStart()
      this.moveEnd()
    }
    this.previousStateOfIsMonomersOnSameHorizontalLine =
      this.polymerBond.isHorizontal
  }

  /**
   * Generate linear bond path (straight line)
   */
  public generateLinearBondPath(): void {
    const { startPosition, endPosition } = this.scaledPosition
    this.path = `
      M${startPosition.x},${startPosition.y}
      L${endPosition.x},${endPosition.y}
    `
  }

  /**
   * Generate enveloping bond path (curved around monomers)
   */
  public generateEnvelopingBondPath(): void {
    // Simplified implementation for enveloping bonds
    const { startPosition, endPosition } = this.scaledPosition

    // Create a path that goes around overlapping monomers
    const midX = (startPosition.x + endPosition.x) / 2
    const midY = (startPosition.y + endPosition.y) / 2

    // Calculate offset for the curve
    const dx = endPosition.x - startPosition.x
    const dy = endPosition.y - startPosition.y
    const length = Math.sqrt(dx * dx + dy * dy)

    if (length < 40) {
      // Short bond - just use linear
      this.generateLinearBondPath()
      return
    }

    // Create curved path
    const curveOffset = 15
    const perpX = -dy / length * curveOffset
    const perpY = dx / length * curveOffset

    this.path = `
      M${startPosition.x},${startPosition.y}
      Q${midX + perpX},${midY + perpY}
      ${endPosition.x},${endPosition.y}
    `
  }

  /**
   * Append bond graph element
   */
  private appendBondGraph(rootElement: D3SvgElementSelection<SVGGElement, void>): void {
    const isFinished = this.polymerBond.finished

    this.bodyElement = rootElement
      .append('path')
      .attr('d', this.path)
      .attr('fill', 'none')
      .attr('stroke', isFinished ? '#333333' : '#0097A8')
      .attr('stroke-width', 1)
      .attr('class', 'selection-area')
      .attr('pointer-events', isFinished ? 'stroke' : 'none')
      .attr('data-testid', 'bond')
      .attr('data-bondtype', 'covalent')
      .attr('data-bondid', this.polymerBond.id)
      .attr('data-frommonomerid', this.polymerBond.firstMonomerId)
      .attr('data-tomonomerid', this.polymerBond.secondMonomerId)
      .attr('data-fromattachmentpoint', this.polymerBond.firstAttachmentPoint)
      .attr('data-toattachmentpoint', this.polymerBond.secondAttachmentPoint)
      .data([this]) as D3SvgElementSelection<SVGPathElement, this>
  }

  /**
   * Append root element for bond
   */
  private appendRootElement(): D3SvgElementSelection<SVGGElement, void> {
    return this.canvas
      .insert('g', '.monomer')
      .data([this as unknown as void])
      .on('mouseover', (event: MouseEvent) => {
        this.handleMouseOver(event)
      })
      .on('mousemove', (event: MouseEvent) => {
        this.handleMouseMove(event)
      })
      .on('mouseout', (event: MouseEvent) => {
        this.handleMouseOut(event)
      })
      .attr('pointer-events', this.polymerBond.finished ? 'stroke' : 'none')
  }

  /**
   * Handle mouse over event
   */
  private handleMouseOver(_event: MouseEvent): void {
    this.drawingEntity.hovered = true
    this.appendHover(this.hoverAreaElement as D3SvgElementSelection<SVGGElement, void> | undefined)
  }

  /**
   * Handle mouse move event
   */
  private handleMouseMove(_event: MouseEvent): void {
    // Default implementation
  }

  /**
   * Handle mouse out event
   */
  private handleMouseOut(_event: MouseEvent): void {
    this.drawingEntity.hovered = false
    this.removeHover()
  }

  /**
   * Show the bond on canvas
   */
  public show(_theme?: RenderTheme): void {
    this.rootElement = this.rootElement || this.appendRootElement()

    // Generate appropriate path based on bond type
    if (this.polymerBond.isOverlappedByMonomer) {
      this.generateEnvelopingBondPath()
    } else {
      this.generateLinearBondPath()
    }

    this.appendBondGraph(this.rootElement)
    this.appendHoverAreaElement()
    this.drawSelection()
  }

  /**
   * Draw selection highlight
   */
  public drawSelection(): void {
    if (this.polymerBond.selected) {
      this.selectionElement?.remove()
      this.selectionElement = this.rootElement
        ?.insert('path', ':first-child')
        .attr('d', this.path)
        .attr('fill', 'none')
        .attr('stroke', '#57FF8F')
        .attr('stroke-width', '5')
        .attr('class', 'dynamic-element')
    } else {
      this.selectionElement?.remove()
    }
  }

  /**
   * Move bond end position
   */
  public moveEnd(): void {
    this.generateLinearBondPath()
    this.bodyElement?.attr('d', this.path)
    this.hoverAreaElement?.attr('d', this.path)
    this.selectionElement?.attr('d', this.path)

    this.hoverCircleAreaElement
      ?.attr('cx', this.scaledPosition.endPosition.x)
      .attr('cy', this.scaledPosition.endPosition.y)
  }

  /**
   * Move bond start position
   */
  public moveStart(): void {
    this.generateLinearBondPath()
    this.bodyElement?.attr('d', this.path)
    this.hoverAreaElement?.attr('d', this.path)
    this.selectionElement?.attr('d', this.path)
  }

  /**
   * Append hover area element
   */
  protected appendHoverAreaElement(): void {
    this.hoverAreaElement = this.rootElement
      ?.append('path')
      .attr('d', this.path)
      .attr('fill', 'none')
      .attr('stroke', 'transparent')
      .attr('stroke-width', '10')

    this.hoverCircleAreaElement = this.rootElement
      ?.append('circle')
      .attr('cursor', 'pointer')
      .attr('r', '1')
      .attr('fill', 'transparent')
      .attr('pointer-events', 'none')
      .attr('stroke-width', '10')
      .attr('cx', this.scaledPosition.endPosition.x)
      .attr('cy', this.scaledPosition.endPosition.y)
  }

  /**
   * Append hover element
   */
  public appendHover(
    _hoverAreaElement: D3SvgElementSelection<SVGGElement, void> | undefined
  ): D3SvgElementSelection<SVGPathElement, void> | void {
    if (!this.bodyElement) return

    this.bodyElement.attr('stroke', '#0097A8').attr('pointer-events', 'none')

    if (this.polymerBond.selected && this.selectionElement) {
      this.selectionElement.attr('stroke', '#CCFFDD')
    }
  }

  /**
   * Remove hover element
   */
  public removeHover(): void {
    if (!this.bodyElement || !this.hoverAreaElement) return

    this.bodyElement
      .attr('stroke', '#333333')
      .attr('pointer-events', this.polymerBond.finished ? 'stroke' : 'none')

    if (this.polymerBond.selected && this.selectionElement) {
      this.selectionElement.attr('stroke', '#57FF8F')
    }
  }

  /**
   * Remove the bond from canvas
   */
  public remove(): void {
    super.remove()
  }
}