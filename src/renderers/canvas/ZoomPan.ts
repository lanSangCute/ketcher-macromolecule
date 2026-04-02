/**
 * ZoomPan - Zoom and pan management for the SVG canvas
 *
 * Based on ketcher-core/src/application/editor/tools/Zoom.ts
 */

import { zoom, ZoomTransform, zoomIdentity, type Selection } from 'd3'
import type { SvgCanvas } from './SvgCanvas'

/**
 * Zoom level constraints
 */
export const MIN_ZOOM = 0.2
export const MAX_ZOOM = 4.0
export const DEFAULT_ZOOM = 1.0

/**
 * Zoom step for zoom in/out operations
 */
export const ZOOM_STEP = 0.2

/**
 * ZoomPan class - manages zoom and pan operations on the SVG canvas
 */
export class ZoomPan {
  private svgCanvas: SvgCanvas
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private zoomBehavior: any
  private currentTransform: ZoomTransform = zoomIdentity
  private zoomGroup: Selection<SVGGElement, void, any, any>

  // Event handlers
  private onZoomChange?: (level: number) => void
  private onTransformChange?: (transform: ZoomTransform) => void

  constructor(
    canvas: SvgCanvas,
    options?: {
      onZoomChange?: (level: number) => void
      onTransformChange?: (transform: ZoomTransform) => void
    }
  ) {
    this.svgCanvas = canvas
    this.onZoomChange = options?.onZoomChange
    this.onTransformChange = options?.onTransformChange

    // Create zoom group
    this.zoomGroup = canvas.createZoomGroup()

    // Initialize zoom behavior
    this.zoomBehavior = zoom<SVGSVGElement, void>()
      .scaleExtent([MIN_ZOOM, MAX_ZOOM])
      .on('zoom', this.handleZoom.bind(this))

    // Apply zoom behavior to the wrapper
    canvas.getWrapper().call(this.zoomBehavior as any)
  }

  /**
   * Handle zoom event
   */
  private handleZoom(event: any): void {
    this.currentTransform = event.transform
    this.svgCanvas.applyZoomTransform({
      x: this.currentTransform.x,
      y: this.currentTransform.y,
      k: this.currentTransform.k,
    })

    // Notify listeners
    this.onZoomChange?.(this.currentTransform.k)
    this.onTransformChange?.(this.currentTransform)
  }

  /**
   * Get current zoom level
   */
  public getZoomLevel(): number {
    return this.currentTransform.k
  }

  /**
   * Get current transform
   */
  public getTransform(): ZoomTransform {
    return this.currentTransform
  }

  /**
   * Zoom in by one step
   */
  public zoomIn(): void {
    const newScale = Math.min(MAX_ZOOM, this.currentTransform.k + ZOOM_STEP)
    this.setZoomLevel(newScale)
  }

  /**
   * Zoom out by one step
   */
  public zoomOut(): void {
    const newScale = Math.max(MIN_ZOOM, this.currentTransform.k - ZOOM_STEP)
    this.setZoomLevel(newScale)
  }

  /**
   * Set zoom level to specific value
   */
  public setZoomLevel(level: number): void {
    const clampedLevel = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, level))
    const wrapper = this.svgCanvas.getWrapper()

    // Calculate center point for zooming
    const dimensions = this.svgCanvas.getDimensions()
    const centerX = dimensions.width / 2
    const centerY = dimensions.height / 2

    // Apply zoom centered on viewport center
    wrapper.call(
      this.zoomBehavior.transform as any,
      zoomIdentity
        .translate(centerX, centerY)
        .scale(clampedLevel)
        .translate(-centerX / clampedLevel, -centerY / clampedLevel)
    )
  }

  /**
   * Zoom to fit all content
   */
  public zoomToFit(padding = 20): void {
    const drawnStructures = this.svgCanvas.getDrawnStructures()
    const node = drawnStructures.node()

    if (!node) return

    const bbox = node.getBBox()
    const dimensions = this.svgCanvas.getDimensions()

    if (bbox.width === 0 || bbox.height === 0) return

    // Calculate scale to fit
    const scaleX = (dimensions.width - padding * 2) / bbox.width
    const scaleY = (dimensions.height - padding * 2) / bbox.height
    const scale = Math.min(scaleX, scaleY, MAX_ZOOM)

    // Calculate translation to center
    const centerX = dimensions.width / 2
    const centerY = dimensions.height / 2
    const contentCenterX = bbox.x + bbox.width / 2
    const contentCenterY = bbox.y + bbox.height / 2

    const wrapper = this.svgCanvas.getWrapper()
    wrapper.call(
      this.zoomBehavior.transform as any,
      zoomIdentity
        .translate(centerX, centerY)
        .scale(scale)
        .translate(-contentCenterX, -contentCenterY)
    )
  }

  /**
   * Reset zoom to default level
   */
  public resetZoom(): void {
    const wrapper = this.svgCanvas.getWrapper()
    wrapper.call(this.zoomBehavior.transform as any, zoomIdentity)
  }

  /**
   * Pan to specific position
   */
  public panTo(x: number, y: number): void {
    const wrapper = this.svgCanvas.getWrapper()
    wrapper.call(
      this.zoomBehavior.transform as any,
      zoomIdentity.translate(x, y).scale(this.currentTransform.k)
    )
  }

  /**
   * Pan by delta
   */
  public panBy(dx: number, dy: number): void {
    const wrapper = this.svgCanvas.getWrapper()
    const newX = this.currentTransform.x + dx
    const newY = this.currentTransform.y + dy

    wrapper.call(
      this.zoomBehavior.transform as any,
      zoomIdentity.translate(newX, newY).scale(this.currentTransform.k)
    )
  }

  /**
   * Center on specific point
   */
  public centerOn(x: number, y: number): void {
    const dimensions = this.svgCanvas.getDimensions()
    const centerX = dimensions.width / 2
    const centerY = dimensions.height / 2
    const scale = this.currentTransform.k

    const wrapper = this.svgCanvas.getWrapper()
    wrapper.call(
      this.zoomBehavior.transform as any,
      zoomIdentity
        .translate(centerX, centerY)
        .scale(scale)
        .translate(-x, -y)
    )
  }

  /**
   * Convert screen coordinates to model coordinates
   */
  public screenToModel(screenX: number, screenY: number): { x: number; y: number } {
    const inverted = this.currentTransform.invert([screenX, screenY])
    return { x: inverted[0], y: inverted[1] }
  }

  /**
   * Convert model coordinates to screen coordinates
   */
  public modelToScreen(modelX: number, modelY: number): { x: number; y: number } {
    const transformed = this.currentTransform.apply([modelX, modelY])
    return { x: transformed[0], y: transformed[1] }
  }

  /**
   * Get zoom wrapper element for appending content
   */
  public getZoomGroup(): Selection<SVGGElement, void, any, any> {
    return this.zoomGroup
  }

  /**
   * Enable/disable zoom interactions
   */
  public setEnabled(enabled: boolean): void {
    const wrapper = this.svgCanvas.getWrapper()
    if (enabled) {
      wrapper.call(this.zoomBehavior as any)
    } else {
      wrapper.on('.zoom', null)
    }
  }

  /**
   * Destroy the zoom manager
   */
  public destroy(): void {
    this.svgCanvas.getWrapper().on('.zoom', null)
  }
}