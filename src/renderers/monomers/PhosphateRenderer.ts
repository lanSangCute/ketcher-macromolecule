/**
 * PhosphateRenderer - Renderer for phosphate monomers
 *
 * Based on ketcher-core/src/application/render/renderers/PhosphateRenderer.ts
 */

import { BaseMonomerRenderer, type D3SvgElementSelection, type RenderTheme } from '../base/BaseMonomerRenderer'
import type { SvgCanvas } from '../canvas/SvgCanvas'
import { MONOMER_SYMBOLS_IDS, UNRESOLVED_MONOMER_COLOR } from '../canvas/SvgCanvas'
import type { Phosphate } from '@/types'

/**
 * PhosphateRenderer - Renders phosphate monomers (P, modified phosphates)
 */
export class PhosphateRenderer extends BaseMonomerRenderer {
  constructor(monomer: Phosphate, canvas: SvgCanvas, scale?: number) {
    super(
      monomer,
      canvas,
      MONOMER_SYMBOLS_IDS.PHOSPHATE.hover,
      MONOMER_SYMBOLS_IDS.PHOSPHATE.body,
      scale
    )
  }

  /**
   * Get monomer color - phosphates have specific coloring
   */
  protected getMonomerColor(theme: RenderTheme): string {
    return theme.monomer.color['P']?.regular ?? '#DC143C'
  }

  /**
   * Get text color for phosphate label
   */
  public get textColor(): string {
    if (this.monomer.props?.unresolved) {
      return '#fff'
    }
    return this.monomer.isModification ? '#fff' : '#333333'
  }

  /**
   * Get modification configuration
   */
  protected get modificationConfig(): { backgroundId: string } | undefined {
    if (this.monomer.props?.unresolved) {
      return undefined
    }
    return { backgroundId: '#phosphate-modified-background' }
  }

  /**
   * Append body element (the phosphate symbol - small circle)
   */
  protected appendBody(
    rootElement: D3SvgElementSelection<SVGGElement, void>,
    theme?: RenderTheme
  ): D3SvgElementSelection<SVGUseElement, this> {
    const effectiveTheme = theme ?? this.getDefaultTheme()
    const isUnresolved = this.monomer.props?.unresolved
    const color = isUnresolved ? UNRESOLVED_MONOMER_COLOR : this.getMonomerColor(effectiveTheme)

    return rootElement
      .append('use')
      .data([this])
      .attr('href', MONOMER_SYMBOLS_IDS.PHOSPHATE.body)
      .attr('fill', color) as D3SvgElementSelection<SVGUseElement, this>
  }

  /**
   * Show the phosphate monomer
   */
  public show(theme?: RenderTheme): void {
    super.show(theme)
  }

  /**
   * Get enumeration element position (no enumeration for phosphates)
   */
  public get enumerationElementPosition(): undefined {
    return undefined
  }

  /**
   * Get beginning element position (no terminal indicator for phosphates)
   */
  public get beginningElementPosition(): undefined {
    return undefined
  }
}