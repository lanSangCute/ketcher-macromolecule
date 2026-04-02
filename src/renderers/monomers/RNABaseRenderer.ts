/**
 * RNABaseRenderer - Renderer for RNA base monomers
 *
 * Based on ketcher-core/src/application/render/renderers/RNABaseRenderer.ts
 */

import { BaseMonomerRenderer, type D3SvgElementSelection, type RenderTheme } from '../base/BaseMonomerRenderer'
import type { SvgCanvas } from '../canvas/SvgCanvas'
import { MONOMER_SYMBOLS_IDS, UNRESOLVED_MONOMER_COLOR } from '../canvas/SvgCanvas'
import type { RNABase } from '@/types'

/**
 * RNABaseRenderer - Renders RNA base monomers (A, U, G, C, etc.)
 */
export class RNABaseRenderer extends BaseMonomerRenderer {
  constructor(monomer: RNABase, canvas: SvgCanvas, scale?: number) {
    super(
      monomer,
      canvas,
      MONOMER_SYMBOLS_IDS.BASE.hover,
      MONOMER_SYMBOLS_IDS.BASE.body,
      scale
    )
  }

  /**
   * Get text color for base label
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
    return { backgroundId: '#rna-base-modified-background' }
  }

  /**
   * Append body element (the base symbol)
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
      .attr('href', MONOMER_SYMBOLS_IDS.BASE.body)
      .attr('fill', color) as D3SvgElementSelection<SVGUseElement, this>
  }

  /**
   * Show the RNA base monomer
   */
  public show(theme?: RenderTheme): void {
    super.show(theme)
    this.appendEnumeration()
  }

  /**
   * Get enumeration element position
   */
  public get enumerationElementPosition(): { x: number; y: number } {
    return { x: 11, y: 5 }
  }

  /**
   * Get beginning element position (no terminal indicator for bases)
   */
  public get beginningElementPosition(): undefined {
    return undefined
  }
}