/**
 * Ruler - Ruler component for the SVG canvas
 *
 * Displays horizontal and vertical rulers with tick marks
 */

import type { SvgCanvas, D3SvgElementSelection } from './SvgCanvas'
import type { ZoomPan } from './ZoomPan'

/**
 * Ruler configuration
 */
export const RULER_HEIGHT = 20
export const RULER_TICK_INTERVAL = 50 // pixels
export const RULER_MAJOR_TICK_INTERVAL = 200 // pixels

/**
 * Ruler class - displays rulers on the canvas edges
 */
export class Ruler {
  private svgCanvas: SvgCanvas
  private zoomPan: ZoomPan
  private horizontalRuler: D3SvgElementSelection<SVGGElement, void>
  private verticalRuler: D3SvgElementSelection<SVGGElement, void>
  private visible: boolean = true

  constructor(canvas: SvgCanvas, zoomPan: ZoomPan) {
    this.svgCanvas = canvas
    this.zoomPan = zoomPan

    // Create ruler groups
    this.horizontalRuler = this.createHorizontalRuler()
    this.verticalRuler = this.createVerticalRuler()

    // Subscribe to zoom changes
    this.zoomPan.getTransform() // Initial state
  }

  /**
   * Create horizontal ruler
   */
  private createHorizontalRuler(): D3SvgElementSelection<SVGGElement, void> {
    const wrapper = this.svgCanvas.getWrapper()

    const ruler = wrapper
      .insert('g', ':first-child')
      .attr('class', 'ruler horizontal-ruler')
      .attr('transform', `translate(0, 0)`)

    // Background
    ruler
      .append('rect')
      .attr('class', 'ruler-background')
      .attr('x', 0)
      .attr('y', 0)
      .attr('height', RULER_HEIGHT)
      .attr('fill', '#f5f5f5')
      .attr('stroke', '#ddd')

    return ruler
  }

  /**
   * Create vertical ruler
   */
  private createVerticalRuler(): D3SvgElementSelection<SVGGElement, void> {
    const wrapper = this.svgCanvas.getWrapper()

    const ruler = wrapper
      .insert('g', ':first-child')
      .attr('class', 'ruler vertical-ruler')
      .attr('transform', `translate(0, ${RULER_HEIGHT})`)

    // Background
    ruler
      .append('rect')
      .attr('class', 'ruler-background')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', RULER_HEIGHT)
      .attr('fill', '#f5f5f5')
      .attr('stroke', '#ddd')

    return ruler
  }

  /**
   * Update rulers based on current zoom and pan
   */
  public update(): void {
    const transform = this.zoomPan.getTransform()
    const dimensions = this.svgCanvas.getDimensions()
    const scale = transform.k
    const offsetX = transform.x
    const offsetY = transform.y

    // Update horizontal ruler
    this.updateHorizontalRuler(dimensions.width, scale, offsetX)

    // Update vertical ruler
    this.updateVerticalRuler(dimensions.height, scale, offsetY)
  }

  /**
   * Update horizontal ruler ticks
   */
  private updateHorizontalRuler(
    width: number,
    scale: number,
    offsetX: number
  ): void {
    // Update background width
    this.horizontalRuler
      .select('.ruler-background')
      .attr('width', width)

    // Remove old ticks
    this.horizontalRuler.selectAll('.ruler-tick').remove()
    this.horizontalRuler.selectAll('.ruler-label').remove()

    // Calculate visible range
    const startX = Math.floor(-offsetX / scale / RULER_TICK_INTERVAL) * RULER_TICK_INTERVAL
    const endX = Math.ceil((width - offsetX) / scale / RULER_TICK_INTERVAL) * RULER_TICK_INTERVAL

    // Draw ticks
    for (let x = startX; x <= endX; x += RULER_TICK_INTERVAL) {
      const screenX = x * scale + offsetX
      const isMajor = x % RULER_MAJOR_TICK_INTERVAL === 0

      if (screenX >= 0 && screenX <= width) {
        // Draw tick line
        this.horizontalRuler
          .append('line')
          .attr('class', 'ruler-tick')
          .attr('x1', screenX)
          .attr('y1', isMajor ? 0 : RULER_HEIGHT / 2)
          .attr('x2', screenX)
          .attr('y2', RULER_HEIGHT)
          .attr('stroke', '#999')
          .attr('stroke-width', isMajor ? 1 : 0.5)

        // Draw label for major ticks
        if (isMajor && x !== 0) {
          this.horizontalRuler
            .append('text')
            .attr('class', 'ruler-label')
            .attr('x', screenX)
            .attr('y', RULER_HEIGHT - 4)
            .attr('text-anchor', 'middle')
            .attr('font-size', '10px')
            .attr('fill', '#666')
            .text(Math.abs(x).toString())
        }
      }
    }
  }

  /**
   * Update vertical ruler ticks
   */
  private updateVerticalRuler(
    height: number,
    scale: number,
    offsetY: number
  ): void {
    // Update background height
    this.verticalRuler
      .select('.ruler-background')
      .attr('height', height - RULER_HEIGHT)

    // Remove old ticks
    this.verticalRuler.selectAll('.ruler-tick').remove()
    this.verticalRuler.selectAll('.ruler-label').remove()

    // Calculate visible range
    const startY = Math.floor(-offsetY / scale / RULER_TICK_INTERVAL) * RULER_TICK_INTERVAL
    const endY = Math.ceil((height - RULER_HEIGHT - offsetY) / scale / RULER_TICK_INTERVAL) * RULER_TICK_INTERVAL

    // Draw ticks
    for (let y = startY; y <= endY; y += RULER_TICK_INTERVAL) {
      const screenY = y * scale + offsetY + RULER_HEIGHT
      const isMajor = y % RULER_MAJOR_TICK_INTERVAL === 0

      if (screenY >= RULER_HEIGHT && screenY <= height) {
        // Draw tick line
        this.verticalRuler
          .append('line')
          .attr('class', 'ruler-tick')
          .attr('x1', isMajor ? 0 : RULER_HEIGHT / 2)
          .attr('y1', screenY)
          .attr('x2', RULER_HEIGHT)
          .attr('y2', screenY)
          .attr('stroke', '#999')
          .attr('stroke-width', isMajor ? 1 : 0.5)

        // Draw label for major ticks
        if (isMajor && y !== 0) {
          this.verticalRuler
            .append('text')
            .attr('class', 'ruler-label')
            .attr('x', 4)
            .attr('y', screenY + 4)
            .attr('text-anchor', 'start')
            .attr('font-size', '10px')
            .attr('fill', '#666')
            .text(Math.abs(y).toString())
        }
      }
    }
  }

  /**
   * Set ruler visibility
   */
  public setVisible(visible: boolean): void {
    this.visible = visible
    this.horizontalRuler.style('display', visible ? 'block' : 'none')
    this.verticalRuler.style('display', visible ? 'block' : 'none')
  }

  /**
   * Get ruler visibility
   */
  public isVisible(): boolean {
    return this.visible
  }

  /**
   * Destroy the rulers
   */
  public destroy(): void {
    this.horizontalRuler.remove()
    this.verticalRuler.remove()
  }
}