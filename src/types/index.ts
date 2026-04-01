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