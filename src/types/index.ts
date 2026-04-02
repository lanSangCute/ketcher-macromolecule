/**
 * Core type definitions for Ketcher Vue
 */

// Editor types
export enum EditorType {
  Micromolecules = 'micromolecules',
  Macromolecules = 'macromolecules',
}

// Layout modes for macromolecules editor
export enum LayoutModeType {
  Flex = 'flex-layout-mode',
  Snake = 'snake-layout-mode',
  Sequence = 'sequence-layout-mode',
}

export type LayoutMode = LayoutModeType

// Tool names - must match ketcher-core ToolName enum
export enum ToolName {
  monomer = 'monomer',
  preset = 'preset',
  selectRectangle = 'select-rectangle',
  selectLasso = 'select-lasso',
  selectStructure = 'select-structure',
  bondSingle = 'bond-single',
  bondHydrogen = 'bond-hydrogen',
  erase = 'erase',
  clear = 'clear',
  hand = 'hand',
}

// Sequence types
export enum SequenceType {
  RNA = 'RNA',
  DNA = 'DNA',
  PEPTIDE = 'PEPTIDE',
}

// Monomer classes
export enum MonomerClass {
  PEPTIDE = 'PEPTIDE',
  RNA = 'RNA',
  DNA = 'DNA',
  SUGAR = 'SUGAR',
  PHOSPHATE = 'PHOSPHATE',
  BASE = 'BASE',
  CHEM = 'CHEM',
}

// Selection types
export interface EditorSelection {
  atoms?: number[]
  bonds?: number[]
  monomers?: number[]
}

// Position
export interface Vec2 {
  x: number
  y: number
}

// Monomer item from library
export interface MonomerItem {
  id: string
  props: {
    MonomerName: string
    MonomerClass: MonomerClass
    aliasHELM?: string
    naturalAnalogShort?: string
    modificationTypes?: string[]
    idtAliases?: {
      base?: string
      modifications?: {
        endpoint3?: string
        endpoint5?: string
        internal?: string
      }
    }
    MonomerNaturalAnalogCode?: string
  }
}

// RNA Preset
export interface RNAPreset {
  name: string
  sugar: string
  base?: string
  phosphate?: string
  connections?: Array<{
    from: string
    to: string
  }>
}

// Editor theme
export interface EditorTheme {
  color: {
    background: {
      canvas: string
      toolbar: string
    }
    primary: string
    secondary: string
    border: string
    text: {
      primary: string
      secondary: string
    }
  }
  shadow: {
    mainLayoutBlocks: string
  }
}

// Modal types
export enum ModalType {
  Open = 'open',
  Save = 'save',
  Settings = 'settings',
  About = 'about',
  Error = 'error',
  Confirm = 'confirm',
}

// Preview types
export enum PreviewType {
  Monomer = 'monomer',
  RNAPreset = 'rna-preset',
}

export interface EditorStatePreview {
  type: PreviewType
  monomer?: MonomerItem
  rnaPreset?: RNAPreset
  style: Record<string, string>
}

// Event types
export type EditorEventType =
  | 'change'
  | 'selection'
  | 'zoom'
  | 'layoutModeChange'
  | 'toolChange'
  | 'libraryUpdate'

// Export format types
export enum ExportFormat {
  SMILES = 'smiles',
  EXTENDED_SMILES = 'extended-smiles',
  MOLFILE = 'molfile',
  MOLFILE_V3000 = 'molfile-v3000',
  KET = 'ket',
  FASTA = 'fasta',
  SEQUENCE = 'sequence',
  SEQUENCE_3LETTER = 'sequence-3-letter',
  IDT = 'idt',
  HELM = 'helm',
  CML = 'cml',
  CDXML = 'cdxml',
}

// File formats for import
export enum ImportFormat {
  SMILES = 'smiles',
  MOLFILE = 'molfile',
  KET = 'ket',
  FASTA = 'fasta',
  HELM = 'helm',
  IDT = 'idt',
  SEQUENCE = 'sequence',
  CML = 'cml',
  CDXML = 'cdxml',
  SDF = 'sdf',
}

// ============================================
// Drawing Entity Types (for rendering)
// ============================================

/**
 * Drawing Entity - Base interface for all drawable entities
 */
export interface DrawingEntity {
  id: string
  position: Vec2
  selected: boolean
  hovered: boolean
  entityType?: string
}

/**
 * Base Monomer interface
 */
export interface BaseMonomer extends DrawingEntity {
  label: string
  props?: MonomerItem['props'] & {
    unresolved?: boolean
    MonomerType?: string
  }
  isModification: boolean
  monomerClass?: MonomerClass
  attachmentPointsToBonds?: Record<string, any>
  listOfAttachmentPoints?: string[]
}

/**
 * Peptide monomer
 */
export interface Peptide extends BaseMonomer {
  props?: BaseMonomer['props'] & {
    MonomerNaturalAnalogCode?: string
  }
}

/**
 * RNA Base monomer
 */
export interface RNABase extends BaseMonomer {
  props?: BaseMonomer['props'] & {
    MonomerNaturalAnalogCode?: string
  }
}

/**
 * Sugar monomer
 */
export interface Sugar extends BaseMonomer {
  props?: BaseMonomer['props'] & {
    MonomerNaturalAnalogCode?: string
  }
}

/**
 * Phosphate monomer
 */
export interface Phosphate extends BaseMonomer {
  props?: BaseMonomer['props'] & {
    MonomerNaturalAnalogCode?: string
  }
}

/**
 * CHEM monomer (custom chemical fragment)
 */
export interface ChemMonomer extends BaseMonomer {
  props?: BaseMonomer['props'] & {
    isMicromoleculeFragment?: boolean
  }
}

/**
 * Polymer Bond interface
 */
export interface PolymerBond extends DrawingEntity {
  firstMonomerId: string
  secondMonomerId: string
  firstAttachmentPoint: string
  secondAttachmentPoint: string
  startPosition: Vec2
  endPosition: Vec2
  finished: boolean
  isHorizontal: boolean
  isOverlappedByMonomer: boolean
  mode?: 'flex' | 'snake'
  bondType?: 'covalent'
}

/**
 * Hydrogen Bond interface
 */
export interface HydrogenBond extends DrawingEntity {
  firstMonomerId: string
  secondMonomerId: string
  startPosition: Vec2
  endPosition: Vec2
  bondType: 'hydrogen'
}

/**
 * Drawing Entities Manager interface
 */
export interface DrawingEntitiesManager {
  entities: Map<string, DrawingEntity>
  monomers: Map<string, BaseMonomer>
  bonds: Map<string, PolymerBond | HydrogenBond>
  selectedEntitiesArr: DrawingEntity[]
  addEntity(entity: DrawingEntity): void
  removeEntity(id: string): void
  getEntity(id: string): DrawingEntity | undefined
  unselectAllDrawingEntities(): any
}

// ============================================
// Renderer Types
// ============================================

/**
 * Renderer factory function type
 */
export type RendererFactory = (
  entity: DrawingEntity,
  canvas: any
) => any

/**
 * Render theme configuration
 */
export interface RenderThemeConfig {
  monomer: {
    color: Record<string, { regular: string; hover?: string; selected?: string }>
  }
  peptide: {
    color: Record<string, { regular: string }>
  }
  bond: {
    color: string
    hoverColor: string
    selectionColor: string
  }
}

/**
 * Zoom transform interface
 */
export interface ZoomTransform {
  x: number
  y: number
  k: number
  apply(point: [number, number]): [number, number]
  invert(point: [number, number]): [number, number]
}