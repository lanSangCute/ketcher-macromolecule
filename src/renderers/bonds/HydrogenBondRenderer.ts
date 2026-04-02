/**
 * HydrogenBondRenderer - Renderer for hydrogen bonds
 *
 * Hydrogen bonds are displayed as dashed lines between monomers
 */

import { BaseRenderer, type D3SvgElementSelection, type RenderTheme } from '../base/BaseRenderer'
import type { SvgCanvas } from '../canvas/SvgCanvas'
import type { HydrogenBond, DrawingEntity, Vec2 } from '@/types'

/**
 * HydrogenBondRenderer - Renders hydrogen bonds as dashed lines
 */
export class HydrogenBondRenderer extends BaseRenderer {
  private selectionElement?: D3SvgElementSelection<SVGPathElement, void>
  private path = ''
  public declare bodyElement?: D3SvgElementSelection<SVGPathElement, this>

  constructor(public readonly hydrogenBond: HydrogenBond, canvas: SvgCanvas) {
    super(hydrogenBond as DrawingEntity, canvas)
  }

  /**
   * Get scaled positions for bond start and end
   */
  private get scaledPosition(): { startPosition: Vec2; endPosition: Vec2 } {
    const scale = 1 // Default zoom level

    return {
      startPosition: {
        x: this.hydrogenBond.startPosition.x * scale,
        y: this.hydrogenBond.startPosition.y * scale,
      },
      endPosition: {
        x: this.hydrogenBond.endPosition.x * scale,
        y: this.hydrogenBond.endPosition.y * scale,
      },
    }
  }

  /**
   * Generate hydrogen bond path (dashed line)
   */
  private generatePath(): void {
    const { startPosition, endPosition } = this.scaledPosition
    this.path = `
      M${startPosition.x},${startPosition.y}
      L${endPosition.x},${endPosition.y}
    `
  }

  /**
   * Append root element for hydrogen bond
   */
  private appendRootElement(): D3SvgElementSelection<SVGGElement, void> {
    return this.canvas
      .insert('g', '.monomer')
      .data([this as unknown as void])
      .on('mouseover', (event: MouseEvent) => {
        this.handleMouseOver(event)
      })
      .on('mouseout', (event: MouseEvent) => {
        this.handleMouseOut(event)
      })
      .attr('pointer-events', 'stroke')
  }

  /**
   * Append bond graph element (dashed line)
   */
  private appendBondGraph(rootElement: D3SvgElementSelection<SVGGElement, void>): void {
    this.bodyElement = rootElement
      .append('path')
      .attr('d', this.path)
      .attr('fill', 'none')
      .attr('stroke', '#333333')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4,4') // Dashed line for hydrogen bonds
      .attr('class', 'hydrogen-bond')
      .attr('pointer-events', 'stroke')
      .attr('data-testid', 'bond')
      .attr('data-bondtype', 'hydrogen')
      .attr('data-bondid', this.hydrogenBond.id)
      .attr('data-frommonomerid', this.hydrogenBond.firstMonomerId)
      .attr('data-tomonomerid', this.hydrogenBond.secondMonomerId)
      .data([this]) as D3SvgElementSelection<SVGPathElement, this>
  }

  /**
   * Handle mouse over event
   */
  private handleMouseOver(_event: MouseEvent): void {
    this.drawingEntity.hovered = true
    this.appendHover(this.hoverAreaElement as D3SvgElementSelection<SVGGElement, void> | undefined)
  }

  /**
   * Handle mouse out event
   */
  private handleMouseOut(_event: MouseEvent): void {
    this.drawingEntity.hovered = false
    this.removeHover()
  }

  /**
   * Show the hydrogen bond on canvas
   */
  public show(_theme?: RenderTheme): void {
    this.rootElement = this.rootElement || this.appendRootElement()
    this.generatePath()
    this.appendBondGraph(this.rootElement)
    this.appendHoverAreaElement()
    this.drawSelection()
  }

  /**
   * Draw selection highlight
   */
  public drawSelection(): void {
    if (this.hydrogenBond.selected) {
      this.selectionElement?.remove()
      this.selectionElement = this.rootElement
        ?.insert('path', ':first-child')
        .attr('d', this.path)
        .attr('fill', 'none')
        .attr('stroke', '#57FF8F')
        .attr('stroke-width', '5')
        .attr('stroke-dasharray', '4,4')
        .attr('class', 'dynamic-element')
    } else {
      this.selectionElement?.remove()
    }
  }

  /**
   * Move selection
   */
  public moveSelection(): void {
    this.generatePath()
    this.bodyElement?.attr('d', this.path)
    this.hoverAreaElement?.attr('d', this.path)
    this.selectionElement?.attr('d', this.path)
  }

  /**
   * Move bond positions
   */
  public move(): void {
    this.generatePath()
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
  }

  /**
   * Append hover element
   */
  public appendHover(
    _hoverAreaElement: D3SvgElementSelection<SVGGElement, void> | undefined
  ): D3SvgElementSelection<SVGPathElement, void> | void {
    if (!this.bodyElement) return

    this.bodyElement.attr('stroke', '#0097A8').attr('pointer-events', 'none')

    if (this.hydrogenBond.selected && this.selectionElement) {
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
      .attr('pointer-events', 'stroke')

    if (this.hydrogenBond.selected && this.selectionElement) {
      this.selectionElement.attr('stroke', '#57FF8F')
    }
  }

  /**
   * Remove the hydrogen bond from canvas
   */
  public remove(): void {
    super.remove()
  }
}