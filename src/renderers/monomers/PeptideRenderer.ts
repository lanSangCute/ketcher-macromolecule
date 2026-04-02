/**
 * PeptideRenderer - Renderer for peptide monomers
 *
 * Based on ketcher-core/src/application/render/renderers/PeptideRenderer.ts
 */

import { BaseMonomerRenderer, type D3SvgElementSelection, type RenderTheme } from '../base/BaseMonomerRenderer'
import type { SvgCanvas } from '../canvas/SvgCanvas'
import { MONOMER_SYMBOLS_IDS, UNRESOLVED_MONOMER_COLOR } from '../canvas/SvgCanvas'
import type { Peptide } from '@/types'

/**
 * PeptideRenderer - Renders peptide/amino acid monomers
 */
export class PeptideRenderer extends BaseMonomerRenderer {
  public CHAIN_START_TERMINAL_INDICATOR_TEXT = 'N'
  public CHAIN_END_TERMINAL_INDICATOR_TEXT = 'C'

  constructor(monomer: Peptide, canvas: SvgCanvas, scale?: number) {
    super(
      monomer,
      canvas,
      MONOMER_SYMBOLS_IDS.PEPTIDE.hover,
      MONOMER_SYMBOLS_IDS.PEPTIDE.body,
      scale
    )
  }

  /**
   * Get modification configuration
   */
  protected get modificationConfig(): { backgroundId: string; requiresFill: boolean } | undefined {
    if (this.monomer.props?.unresolved) {
      return undefined
    }
    return { backgroundId: '#modified-background', requiresFill: true }
  }

  /**
   * Append body element (the peptide symbol)
   */
  protected appendBody(
    rootElement: D3SvgElementSelection<SVGGElement, void>,
    theme?: RenderTheme
  ): D3SvgElementSelection<SVGUseElement, this> {
    const effectiveTheme = theme ?? this.getDefaultTheme()
    const isUnresolved = this.monomer.props?.unresolved
    let color: string

    if (isUnresolved) {
      color = UNRESOLVED_MONOMER_COLOR
    } else {
      const isPeptide = this.monomer.props?.MonomerType === 'PEPTIDE'
      color = isPeptide ? this.getPeptideColor(effectiveTheme) : this.getMonomerColor(effectiveTheme)
    }

    return rootElement
      .append('use')
      .data([this])
      .attr('href', MONOMER_SYMBOLS_IDS.PEPTIDE.body)
      .attr('fill', color) as D3SvgElementSelection<SVGUseElement, this>
  }

  /**
   * Get text color for peptide label
   */
  public get textColor(): string {
    const LIGHT_COLOR = 'white'
    const DARK_COLOR = '#333333'

    if (this.monomer.props?.unresolved) {
      return LIGHT_COLOR
    }

    const peptideColorsMap: Record<string, string> = {
      D: DARK_COLOR,
      E: LIGHT_COLOR,
      K: DARK_COLOR,
      H: LIGHT_COLOR,
      O: LIGHT_COLOR,
      R: LIGHT_COLOR,
      Q: DARK_COLOR,
      Y: LIGHT_COLOR,
      U: DARK_COLOR,
      S: LIGHT_COLOR,
      C: LIGHT_COLOR,
      N: LIGHT_COLOR,
      T: LIGHT_COLOR,
      L: DARK_COLOR,
      I: LIGHT_COLOR,
      F: LIGHT_COLOR,
      A: LIGHT_COLOR,
      W: DARK_COLOR,
      P: DARK_COLOR,
      G: DARK_COLOR,
      M: DARK_COLOR,
      V: DARK_COLOR,
    }

    const monomerCode = this.monomer.props?.MonomerNaturalAnalogCode || 'X'
    let baseColor = peptideColorsMap[monomerCode] ?? super.textColor

    if (this.monomer.isModification) {
      baseColor = baseColor === LIGHT_COLOR ? DARK_COLOR : LIGHT_COLOR
    }

    return baseColor
  }

  /**
   * Show the peptide monomer
   */
  public show(theme?: RenderTheme): void {
    super.show(theme)
    this.appendEnumeration()
  }

  /**
   * Get enumeration element position (position for sequence number)
   */
  public get enumerationElementPosition(): { x: number; y: number } {
    return { x: 10, y: -1 }
  }

  /**
   * Get beginning element position (position for N/C terminal indicator)
   */
  public get beginningElementPosition(): { x: number; y: number } {
    return { x: -6, y: 10 }
  }
}