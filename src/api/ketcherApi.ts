/**
 * Ketcher API Layer - Phase 9
 * 
 * Provides a complete API wrapper for Ketcher structure operations.
 * Based on ketcher-core/src/application/ketcher.ts
 */

import type { Ref } from 'vue'
import { ExportFormat, ImportFormat, type Vec2 } from '@/types'

// ============================================
// Type Definitions
// ============================================

/**
 * Options for setting molecule position
 */
export interface SetMoleculeOptions {
  position?: Vec2
  needZoom?: boolean
}

/**
 * Options for generating images
 */
export interface GenerateImageOptions {
  outputFormat?: 'png' | 'svg'
  width?: number
  height?: number
  backgroundColor?: string
}

/**
 * Calculate data options
 */
export interface CalculateData {
  [key: string]: any
}

/**
 * Calculate result
 */
export interface CalculateResult {
  [key: string]: any
}

/**
 * Recognize (OCR) result
 */
export interface RecognizeResult {
  struct: any
}

/**
 * Update monomers library parameters
 */
export interface UpdateMonomersLibraryParams {
  format?: 'ket' | 'sdf'
  shouldPersist?: boolean
  needDispatchLibraryUpdateEvent?: boolean
}

// ============================================
// Ketcher API Class
// ============================================

/**
 * Ketcher API wrapper for Vue3
 * 
 * Provides methods for:
 * - Structure import (setMolecule, addFragment, setHelm)
 * - Structure export (getSmiles, getMolfile, getKet, etc.)
 * - Editor operations (layout, calculate, recognize, generateImage)
 */
export class KetcherApi {
  private ketcherRef: Ref<any | null>

  constructor(ketcherRef: Ref<any | null>) {
    this.ketcherRef = ketcherRef
  }

  /**
   * Get the underlying Ketcher instance
   */
  getKetcher() {
    return this.ketcherRef.value
  }

  /**
   * Check if Ketcher is initialized
   */
  isInitialized(): boolean {
    return this.ketcherRef.value !== null
  }

  /**
   * Ensure Ketcher is initialized, throw error if not
   */
  private ensureInitialized() {
    if (!this.ketcherRef.value) {
      throw new Error('Ketcher not initialized. Call initialize() first.')
    }
    return this.ketcherRef.value
  }

  // ============================================
  // Structure Import Methods
  // ============================================

  /**
   * Set molecule structure on canvas
   * Replaces the current structure with the provided one
   * 
   * @param structStr - Structure string (KET, MOL, SMILES, HELM, etc.)
   * @param options - Optional position and zoom settings
   */
  async setMolecule(
    structStr: string,
    options?: SetMoleculeOptions
  ): Promise<void> {
    const ketcher = this.ensureInitialized()
    await ketcher.setMolecule(structStr, options)
  }

  /**
   * Add fragment to existing structure
   * Adds the provided structure to the current canvas content
   * 
   * @param structStr - Structure string to add
   * @param options - Optional position settings
   */
  async addFragment(
    structStr: string,
    options?: SetMoleculeOptions
  ): Promise<void> {
    const ketcher = this.ensureInitialized()
    await ketcher.addFragment(structStr, options)
  }

  /**
   * Set structure from HELM string
   * HELM (Hierarchical Editing Language for Macromolecules) format
   * 
   * @param helmStr - HELM format string
   */
  async setHelm(helmStr: string): Promise<void> {
    const ketcher = this.ensureInitialized()
    await ketcher.setHelm(helmStr)
  }

  // ============================================
  // Structure Export Methods - SMILES
  // ============================================

  /**
   * Get SMILES representation of current structure
   * 
   * @param isExtended - If true, returns extended SMILES
   * @throws Error if in macromolecules mode
   */
  async getSmiles(isExtended = false): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getSmiles(isExtended)
  }

  /**
   * Get extended SMILES representation
   */
  async getExtendedSmiles(): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getExtendedSmiles()
  }

  // ============================================
  // Structure Export Methods - Molfile
  // ============================================

  /**
   * Get Molfile representation
   * 
   * @param molfileFormat - 'v2000' or 'v3000'
   * @throws Error if structure contains reaction arrows
   */
  async getMolfile(molfileFormat: 'v2000' | 'v3000' = 'v2000'): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getMolfile(molfileFormat)
  }

  /**
   * Get RXN (reaction) file representation
   * 
   * @param molfileFormat - 'v2000' or 'v3000'
   * @throws Error if structure doesn't contain reaction arrows
   */
  async getRxn(molfileFormat: 'v2000' | 'v3000' = 'v2000'): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getRxn(molfileFormat)
  }

  // ============================================
  // Structure Export Methods - KET
  // ============================================

  /**
   * Get KET (Ketcher Extended Table) representation
   * Native Ketcher format with full fidelity
   */
  async getKet(): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getKet()
  }

  // ============================================
  // Structure Export Methods - Sequences
  // ============================================

  /**
   * Get FASTA format representation
   */
  async getFasta(): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getFasta()
  }

  /**
   * Get sequence representation
   * 
   * @param format - '1-letter' or '3-letter' amino acid codes
   */
  async getSequence(format: '1-letter' | '3-letter' = '1-letter'): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getSequence(format)
  }

  // ============================================
  // Structure Export Methods - IDT/AxoLabs
  // ============================================

  /**
   * Get IDT (Integrated DNA Technologies) format
   * Used for oligonucleotide synthesis
   */
  async getIdt(): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getIdt()
  }

  /**
   * Get AxoLabs format
   * Used for oligonucleotide synthesis
   */
  async getAxoLabs(): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getAxoLabs()
  }

  // ============================================
  // Structure Export Methods - InChI
  // ============================================

  /**
   * Get InChI (International Chemical Identifier)
   * 
   * @param withAuxInfo - Include auxiliary information
   */
  async getInchi(withAuxInfo = false): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getInchi(withAuxInfo)
  }

  /**
   * Get InChIKey - hashed version of InChI
   * Fixed-length identifier for database indexing
   */
  async getInChIKey(): Promise<string> {
    const ketcher = this.ensureInitialized()
    return ketcher.getInChIKey()
  }

  // ============================================
  // Editor Operations - Layout
  // ============================================

  /**
   * Perform automatic layout on current structure
   * Uses Indigo layout algorithm for optimal structure display
   * 
   * @throws Error if in macromolecules mode
   */
  async layout(): Promise<void> {
    const ketcher = this.ensureInitialized()
    await ketcher.layout()
  }

  /**
   * Calculate structure properties
   * Uses Indigo calculation service
   * 
   * @param options - Calculation options
   * @throws Error if in macromolecules mode
   */
  async calculate(options?: CalculateData): Promise<CalculateResult> {
    const ketcher = this.ensureInitialized()
    return ketcher.calculate(options)
  }

  // ============================================
  // Editor Operations - OCR
  // ============================================

  /**
   * Recognize structure from image (OCR)
   * Uses Indigo OCR to convert image to chemical structure
   * 
   * @param image - Image blob (PNG, JPG, etc.)
   * @param version - Optional OCR engine version
   * @throws Error if in macromolecules mode
   */
  async recognize(image: Blob, version?: string): Promise<any> {
    const ketcher = this.ensureInitialized()
    return ketcher.recognize(image, version)
  }

  // ============================================
  // Editor Operations - Image Generation
  // ============================================

  /**
   * Generate image from structure string
   * Creates PNG or SVG image without displaying in editor
   * 
   * @param data - Structure string (KET, MOL, SMILES, etc.)
   * @param options - Image generation options
   * @returns Blob containing the generated image
   */
  async generateImage(
    data: string,
    options: GenerateImageOptions = { outputFormat: 'png' }
  ): Promise<Blob> {
    const ketcher = this.ensureInitialized()
    return ketcher.generateImage(data, options)
  }

  // ============================================
  // Additional Utility Methods
  // ============================================

  /**
   * Check if structure contains reaction
   */
  containsReaction(): boolean {
    const ketcher = this.ensureInitialized()
    return ketcher.containsReaction()
  }

  /**
   * Check if query structure is selected
   */
  isQueryStructureSelected(): boolean {
    const ketcher = this.ensureInitialized()
    return ketcher.isQueryStructureSelected()
  }

  /**
   * Set zoom level
   * 
   * @param value - Zoom level (0.2 - 4.0)
   */
  setZoom(value: number): void {
    const ketcher = this.ensureInitialized()
    ketcher.setZoom(value)
  }

  /**
   * Set editor mode
   * 
   * @param mode - Mode type
   */
  setMode(mode: string): void {
    const ketcher = this.ensureInitialized()
    ketcher.setMode(mode)
  }

  /**
   * Export current canvas as image
   * 
   * @param format - Image format ('png', 'svg')
   * @param params - Export parameters (margin, etc.)
   */
  exportImage(format: 'png' | 'svg', params?: { margin?: number }): void {
    const ketcher = this.ensureInitialized()
    ketcher.exportImage(format, params)
  }

  /**
   * Switch to macromolecules mode
   */
  switchToMacromoleculesMode(): void {
    const ketcher = this.ensureInitialized()
    ketcher.switchToMacromoleculesMode()
  }

  /**
   * Switch to molecules (micromolecules) mode
   */
  switchToMoleculesMode(): void {
    const ketcher = this.ensureInitialized()
    ketcher.switchToMoleculesMode()
  }

  /**
   * Update monomers library
   * 
   * @param rawMonomersData - Monomers data in KET or SDF format
   * @param params - Update parameters
   */
  async updateMonomersLibrary(
    rawMonomersData: string | JSON,
    params?: UpdateMonomersLibraryParams
  ): Promise<void> {
    const ketcher = this.ensureInitialized()
    await ketcher.updateMonomersLibrary(rawMonomersData, params)
  }

  /**
   * Replace monomers library (clear and load new)
   * 
   * @param rawMonomersData - Monomers data in KET or SDF format
   * @param params - Update parameters
   */
  async replaceMonomersLibrary(
    rawMonomersData: string | JSON,
    params?: UpdateMonomersLibraryParams
  ): Promise<void> {
    const ketcher = this.ensureInitialized()
    await ketcher.replaceMonomersLibrary(rawMonomersData, params)
  }

  /**
   * Send custom action event
   * 
   * @param name - Custom action name
   */
  sendCustomAction(name: string): void {
    const ketcher = this.ensureInitialized()
    ketcher.sendCustomAction(name)
  }

  /**
   * Circular layout for monomers
   * Arranges monomers in a circular pattern
   */
  async circularLayoutMonomers(): Promise<void> {
    const ketcher = this.ensureInitialized()
    await ketcher.circularLayoutMonomers()
  }
}

// ============================================
// Format Utilities
// ============================================

/**
 * Identify structure format from string
 * 
 * @param structStr - Structure string
 * @returns Detected format
 */
export function identifyStructFormat(structStr: string): ImportFormat {
  const trimmed = structStr.trim()

  // Check for HELM format
  if (trimmed.includes('PEPTIDE') || trimmed.includes('RNA') || trimmed.includes('DNA')) {
    if (trimmed.includes('$')) {
      return ImportFormat.HELM
    }
  }

  // Check for FASTA format
  if (trimmed.startsWith('>')) {
    return ImportFormat.FASTA
  }

  // Check for SMILES (no newlines, specific characters)
  if (!trimmed.includes('\n') && /^[A-Za-z0-9@+\-\[\]\(\)\\\/#=]+$/.test(trimmed)) {
    return ImportFormat.SMILES
  }

  // Check for Molfile (V2000 or V3000)
  if (trimmed.includes('V2000') || trimmed.includes('V3000')) {
    return ImportFormat.MOLFILE
  }

  // Check for KET format (JSON with root_schema)
  try {
    const parsed = JSON.parse(trimmed)
    if (parsed.root_schema === 'https://lifescience.opensource.epam.com/ket/schema.json') {
      return ImportFormat.KET
    }
  } catch {
    // Not JSON
  }

  // Check for CML
  if (trimmed.includes('<cml') || trimmed.includes('<molecule')) {
    return ImportFormat.CML
  }

  // Check for SDF
  if (trimmed.includes('$$$$')) {
    return ImportFormat.SDF
  }

  // Default to KET
  return ImportFormat.KET
}

/**
 * Validate structure string format
 * 
 * @param structStr - Structure string
 * @param expectedFormat - Expected format
 * @returns True if valid
 */
export function validateStructFormat(
  structStr: string,
  expectedFormat: ImportFormat
): boolean {
  try {
    const detected = identifyStructFormat(structStr)
    return detected === expectedFormat
  } catch {
    return false
  }
}

// ============================================
// Composable Factory
// ============================================

/**
 * Create KetcherApi instance from Vue ref
 * 
 * @param ketcherRef - Vue ref containing Ketcher instance
 * @returns KetcherApi instance
 */
export function createKetcherApi(ketcherRef: Ref<any | null>): KetcherApi {
  return new KetcherApi(ketcherRef)
}
