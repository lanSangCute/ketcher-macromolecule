/**
 * SugarRenderer - Renderer for sugar monomers
 *
 * Based on ketcher-core/src/application/render/renderers/SugarRenderer.ts
 */

import { BaseMonomerRenderer, type D3SvgElementSelection, type RenderTheme } from '../base/BaseMonomerRenderer'
import type { SvgCanvas } from '../canvas/SvgCanvas'
import { MONOMER_SYMBOLS_IDS, UNRESOLVED_MONOMER_COLOR } from '../canvas/SvgCanvas'
import type { Sugar } from '@/types'

/**
 * SugarRenderer - Renders sugar monomers (ribose, deoxyribose, etc.)
 */
export class SugarRenderer extends BaseMonomerRenderer {
  public CHAIN_START_TERMINAL_INDICATOR_TEXT = "'5"
  public CHAIN_END_TERMINAL_INDICATOR_TEXT = "'3"

  constructor(monomer: Sugar, canvas: SvgCanvas, scale?: number) {
    super(
      monomer,
      canvas,
      MONOMER_SYMBOLS_IDS.SUGAR.hover,
      MONOMER_SYMBOLS_IDS.SUGAR.body,
      scale
    )
  }

  /**
   * Get text color for sugar label
   */
  public get textColor(): string {
    if (this.monomer.props?.unresolved) {
      return '#fff'
    }
    return this.monomer.isModification ? '#333333' : '#fff'
  }

  /**
   * Get modification configuration
   */
  protected get modificationConfig(): { backgroundId: string } | undefined {
    if (this.monomer.props?.unresolved) {
      return undefined
    }
    return { backgroundId: '#sugar-modified-background' }
  }

  /**
   * Get monomer color - sugars have specific coloring
   */
  protected getMonomerColor(theme: RenderTheme): string {
    return theme.monomer.color['R']?.regular ?? '#14DC64'
  }

  /**
   * Append body element (the sugar symbol - pentagon shape)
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
      .attr('href', MONOMER_SYMBOLS_IDS.SUGAR.body)
      .attr('fill', color) as D3SvgElementSelection<SVGUseElement, this>
  }

  /**
   * Get enumeration element position (no enumeration for sugars)
   */
  public get enumerationElementPosition(): undefined {
    return undefined
  }

  /**
   * Get beginning element position (position for 5'/3' terminal indicator)
   */
  public get beginningElementPosition(): { x: number; y: number } {
    return { x: -5, y: 7 }
  }
}