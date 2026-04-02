/**
 * RendererManager - Unified manager for all renderers
 *
 * Creates and manages renderers for different entity types,
 * handles batch rendering and updates, provides renderer caching.
 */

import type { SvgCanvas } from './canvas/SvgCanvas'
import { BaseRenderer, type RenderTheme, DEFAULT_RENDER_THEME } from './base/BaseRenderer'
import { PeptideRenderer } from './monomers/PeptideRenderer'
import { RNABaseRenderer } from './monomers/RNABaseRenderer'
import { SugarRenderer } from './monomers/SugarRenderer'
import { PhosphateRenderer } from './monomers/PhosphateRenderer'
import { PolymerBondRenderer } from './bonds/PolymerBondRenderer'
import { HydrogenBondRenderer } from './bonds/HydrogenBondRenderer'
import type {
  DrawingEntity,
  Peptide,
  RNABase,
  Sugar,
  Phosphate,
  PolymerBond,
  HydrogenBond,
  MonomerClass,
} from '@/types'

/**
 * Renderer factory function type
 */
export type RendererFactory = (
  entity: DrawingEntity,
  canvas: SvgCanvas
) => BaseRenderer

/**
 * Entity type enum for renderer selection
 */
export enum EntityType {
  Peptide = 'PEPTIDE',
  RNABase = 'RNA',
  Sugar = 'SUGAR',
  Phosphate = 'PHOSPHATE',
  Chem = 'CHEM',
  PolymerBond = 'PolymerBond',
  HydrogenBond = 'HydrogenBond',
  Nucleotide = 'NUCLEOTIDE',
}

/**
 * Get entity type from monomer class
 */
export function getEntityTypeFromMonomerClass(monomerClass: MonomerClass): EntityType {
  switch (monomerClass) {
    case 'PEPTIDE':
      return EntityType.Peptide
    case 'RNA':
      return EntityType.RNABase
    case 'SUGAR':
      return EntityType.Sugar
    case 'PHOSPHATE':
      return EntityType.Phosphate
    case 'CHEM':
      return EntityType.Chem
    case 'DNA':
      return EntityType.RNABase // DNA bases use similar rendering
    case 'BASE':
      return EntityType.RNABase
    default:
      return EntityType.Peptide // Default to peptide renderer
  }
}

/**
 * RendererManager - Manages all entity renderers
 */
export class RendererManager {
  private canvas: SvgCanvas
  private theme: RenderTheme = DEFAULT_RENDER_THEME
  private rendererCache: Map<string, BaseRenderer> = new Map()

  // Renderer factories by entity type
  private rendererFactories: Map<EntityType, RendererFactory> = new Map()

  constructor(canvas: SvgCanvas) {
    this.canvas = canvas

    // Register default renderer factories
    this.registerRendererFactories()
  }

  /**
   * Register default renderer factories
   */
  private registerRendererFactories(): void {
    this.rendererFactories.set(EntityType.Peptide, (entity, canvas) => {
      return new PeptideRenderer(entity as Peptide, canvas) as BaseRenderer
    })

    this.rendererFactories.set(EntityType.RNABase, (entity, canvas) => {
      return new RNABaseRenderer(entity as RNABase, canvas) as BaseRenderer
    })

    this.rendererFactories.set(EntityType.Sugar, (entity, canvas) => {
      return new SugarRenderer(entity as Sugar, canvas) as BaseRenderer
    })

    this.rendererFactories.set(EntityType.Phosphate, (entity, canvas) => {
      return new PhosphateRenderer(entity as Phosphate, canvas) as BaseRenderer
    })

    this.rendererFactories.set(EntityType.Chem, (entity, canvas) => {
      // CHEM monomers use peptide-style rendering by default
      return new PeptideRenderer(entity as Peptide, canvas) as BaseRenderer
    })

    this.rendererFactories.set(EntityType.PolymerBond, (entity, canvas) => {
      return new PolymerBondRenderer(entity as PolymerBond, canvas) as BaseRenderer
    })

    this.rendererFactories.set(EntityType.HydrogenBond, (entity, canvas) => {
      return new HydrogenBondRenderer(entity as HydrogenBond, canvas) as BaseRenderer
    })
  }

  /**
   * Set rendering theme
   */
  public setTheme(theme: RenderTheme): void {
    this.theme = theme
    // Redraw all renderers with new theme
    this.redrawAll()
  }

  /**
   * Get current theme
   */
  public getTheme(): RenderTheme {
    return this.theme
  }

  /**
   * Create renderer for entity
   */
  public createRenderer(entity: DrawingEntity): BaseRenderer | null {
    const entityType = this.getEntityType(entity)
    const factory = this.rendererFactories.get(entityType)

    if (!factory) {
      console.warn(`No renderer factory for entity type: ${entityType}`)
      return null
    }

    const renderer = factory(entity, this.canvas)
    this.rendererCache.set(entity.id, renderer)

    return renderer
  }

  /**
   * Get entity type from drawing entity
   */
  private getEntityType(entity: DrawingEntity): EntityType {
    // Check if entity has explicit type
    if ('entityType' in entity && entity.entityType) {
      return entity.entityType as EntityType
    }

    // Check if entity is a monomer
    if ('monomerClass' in entity && entity.monomerClass) {
      return getEntityTypeFromMonomerClass(entity.monomerClass as MonomerClass)
    }

    // Check if entity is a bond
    if ('firstMonomerId' in entity && 'secondMonomerId' in entity) {
      if ('bondType' in entity && entity.bondType === 'hydrogen') {
        return EntityType.HydrogenBond
      }
      return EntityType.PolymerBond
    }

    // Check monomer props for class
    const props = 'props' in entity ? entity.props : undefined
    if (props && typeof props === 'object' && 'MonomerClass' in props) {
      return getEntityTypeFromMonomerClass((props as { MonomerClass: MonomerClass }).MonomerClass)
    }

    // Default to peptide
    return EntityType.Peptide
  }

  /**
   * Get existing renderer for entity
   */
  public getRenderer(entityId: string): BaseRenderer | undefined {
    return this.rendererCache.get(entityId)
  }

  /**
   * Show entity on canvas
   */
  public showEntity(entity: DrawingEntity): void {
    let renderer = this.getRenderer(entity.id)

    if (!renderer) {
      renderer = this.createRenderer(entity) ?? undefined
    }

    if (renderer) {
      renderer.show(this.theme)
    }
  }

  /**
   * Remove entity from canvas
   */
  public removeEntity(entityId: string): void {
    const renderer = this.getRenderer(entityId)

    if (renderer) {
      renderer.remove()
      this.rendererCache.delete(entityId)
    }
  }

  /**
   * Update entity rendering
   */
  public updateEntity(entity: DrawingEntity): void {
    const renderer = this.getRenderer(entity.id)

    if (renderer) {
      renderer.move()
      renderer.drawSelection()
    } else {
      this.showEntity(entity)
    }
  }

  /**
   * Batch render multiple entities
   */
  public renderEntities(entities: DrawingEntity[]): void {
    entities.forEach((entity) => {
      this.showEntity(entity)
    })
  }

  /**
   * Batch remove multiple entities
   */
  public removeEntities(entityIds: string[]): void {
    entityIds.forEach((id) => {
      this.removeEntity(id)
    })
  }

  /**
   * Batch update multiple entities
   */
  public updateEntities(entities: DrawingEntity[]): void {
    entities.forEach((entity) => {
      this.updateEntity(entity)
    })
  }

  /**
   * Redraw all cached renderers
   */
  public redrawAll(): void {
    this.rendererCache.forEach((renderer) => {
      renderer.show(this.theme)
    })
  }

  /**
   * Clear all renderers
   */
  public clearAll(): void {
    this.rendererCache.forEach((renderer) => {
      renderer.remove()
    })
    this.rendererCache.clear()
    this.canvas.clear()
  }

  /**
   * Update selection for entities
   */
  public updateSelection(selectedIds: string[]): void {
    this.rendererCache.forEach((renderer, id) => {
      const isSelected = selectedIds.includes(id)
      if (renderer.drawingEntity) {
        renderer.drawingEntity.selected = isSelected
      }
      renderer.drawSelection()
    })
  }

  /**
   * Update hover state for entity
   */
  public updateHover(entityId: string | null): void {
    this.rendererCache.forEach((renderer, id) => {
      const isHovered = id === entityId
      if (renderer.drawingEntity) {
        renderer.drawingEntity.hovered = isHovered
      }
      renderer.redrawHover()
    })
  }

  /**
   * Get all cached renderers
   */
  public getAllRenderers(): Map<string, BaseRenderer> {
    return this.rendererCache
  }

  /**
   * Get renderers count
   */
  public getRenderersCount(): number {
    return this.rendererCache.size
  }

  /**
   * Register custom renderer factory
   */
  public registerRendererFactory(entityType: EntityType, factory: RendererFactory): void {
    this.rendererFactories.set(entityType, factory)
  }

  /**
   * Destroy the renderer manager
   */
  public destroy(): void {
    this.clearAll()
    this.rendererFactories.clear()
  }
}