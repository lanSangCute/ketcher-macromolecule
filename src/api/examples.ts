/**
 * Ketcher API Usage Examples
 * 
 * This file demonstrates how to use the Phase 9 API layer
 * in various scenarios.
 */

import { useKetcherApi } from '@/composables'

// ============================================
// Example 1: Basic Structure Import/Export
// ============================================

export async function exampleBasicImportExport() {
  const {
    setMolecule,
    getKet,
    getSmiles,
    getMolfile,
    isInitialized,
  } = useKetcherApi()

  // Check if initialized
  if (!isInitialized.value) {
    console.error('Ketcher not initialized')
    return
  }

  // Load a structure from KET string
  const ketString = `{
    "root_schema": "https://lifescience.opensource.epam.com/ket/schema.json",
    "structures": []
  }`
  await setMolecule(ketString)

  // Export to different formats
  const ket = await getKet()
  const smiles = await getSmiles()
  const molfile = await getMolfile('v2000')

  console.log('KET:', ket)
  console.log('SMILES:', smiles)
  console.log('Molfile:', molfile)
}

// ============================================
// Example 2: HELM Format for Macromolecules
// ============================================

export async function exampleHelmFormat() {
  const { setHelm, setMolecule, getFasta, getSequence } = useKetcherApi()

  // Load from HELM string (peptide example)
  const helmPeptide = 'PEPTIDE1{A.R.S.G.K}$V2.0$$$'
  await setHelm(helmPeptide)

  // Export to FASTA
  const fasta = await getFasta()
  console.log('FASTA:', fasta)

  // Export to 1-letter sequence
  const sequence = await getSequence('1-letter')
  console.log('Sequence (1-letter):', sequence)

  // Export to 3-letter sequence
  const sequence3Letter = await getSequence('3-letter')
  console.log('Sequence (3-letter):', sequence3Letter)
}

// ============================================
// Example 3: Oligonucleotide Formats (IDT/AxoLabs)
// ============================================

export async function exampleOligoFormats() {
  const { setMolecule, getIdt, getAxoLabs } = useKetcherApi()

  // Load an oligonucleotide structure (KET format)
  const oligoKet = `{
    "root_schema": "https://lifescience.opensource.epam.com/ket/schema.json",
    "structures": []
  }`
  await setMolecule(oligoKet)

  // Export to IDT format for synthesis
  const idtFormat = await getIdt()
  console.log('IDT Format:', idtFormat)

  // Export to AxoLabs format
  const axoLabsFormat = await getAxoLabs()
  console.log('AxoLabs Format:', axoLabsFormat)
}

// ============================================
// Example 4: InChI Identifiers
// ============================================

export async function exampleInChI() {
  const { setMolecule, getInchi, getInChIKey } = useKetcherApi()

  // Load a small molecule
  const molfile = `
  MJ201000
  -OEChem-01242512232D

    4  3  0  0  0  0            999 V2000
    1.2990    0.7500    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
    0.5845    0.3375    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
   -0.1300    0.7500    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
    0.5845   -0.5125    0.0000 C   0  0  0  0  0  0  0  0  0  0  0  0
  1  2  1  0  0  0  0
  2  3  1  0  0  0  0
  2  4  1  0  0  0  0
M  END
  `
  await setMolecule(molfile)

  // Get InChI
  const inchi = await getInchi()
  console.log('InChI:', inchi)

  // Get InChI with auxiliary info
  const inchiAux = await getInchi(true)
  console.log('InChI (with aux):', inchiAux)

  // Get InChIKey (fixed-length hash)
  const inchiKey = await getInChIKey()
  console.log('InChIKey:', inchiKey)
}

// ============================================
// Example 5: Structure Layout and Calculation
// ============================================

export async function exampleLayoutAndCalculate() {
  const { setMolecule, layout, calculate } = useKetcherApi()

  // Load a structure
  const smiles = 'CCO' // Ethanol
  await setMolecule(smiles)

  // Perform automatic layout
  await layout()
  console.log('Layout completed')

  // Calculate properties (if in micromolecules mode)
  try {
    const result = await calculate({
      calculate: 'absorbance, logp, mr',
    })
    console.log('Calculation result:', result)
  } catch (error) {
    console.log('Calculate not available in macromolecules mode')
  }
}

// ============================================
// Example 6: Image Generation
// ============================================

export async function exampleImageGeneration() {
  const { setMolecule, generateImage } = useKetcherApi()

  // Load a structure
  const ketString = `{
    "root_schema": "https://lifescience.opensource.epam.com/ket/schema.json",
    "structures": []
  }`
  await setMolecule(ketString)

  // Generate PNG image
  const pngBlob = await generateImage(ketString, {
    outputFormat: 'png',
    width: 800,
    height: 600,
  })

  // Generate SVG image
  const svgBlob = await generateImage(ketString, {
    outputFormat: 'svg',
  })

  // Convert blob to data URL for display
  const pngUrl = URL.createObjectURL(pngBlob)
  console.log('PNG Image URL:', pngUrl)

  // Clean up
  URL.revokeObjectURL(pngUrl)
}

// ============================================
// Example 7: OCR - Recognize Structure from Image
// ============================================

export async function exampleOCR(imageFile: File) {
  const { recognize, setMolecule } = useKetcherApi()

  // Read image file as blob
  const imageBlob = await imageFile.arrayBuffer()
  const blob = new Blob([imageBlob], { type: imageFile.type })

  try {
    // Recognize structure from image
    const result = await recognize(blob)
    console.log('OCR Result:', result)

    // Set the recognized structure on canvas
    // Note: This returns a Struct object, need to serialize it
  } catch (error) {
    console.error('OCR failed:', error)
  }
}

// ============================================
// Example 8: Fragment Addition
// ============================================

export async function exampleAddFragment() {
  const { setMolecule, addFragment } = useKetcherApi()

  // Set initial structure
  await setMolecule('CCO') // Ethanol

  // Add another fragment at specific position
  await addFragment('CC(=O)O', {
    // Acetic acid
    position: { x: 5, y: 5 },
    needZoom: false,
  })

  console.log('Fragment added')
}

// ============================================
// Example 9: Reaction Handling
// ============================================

export async function exampleReaction() {
  const { setMolecule, getRxn, containsReaction } = useKetcherApi()

  // Load a reaction (would need proper RXN format)
  // await setMolecule(reactionString)

  // Check if structure contains reaction
  const hasReaction = containsReaction()
  console.log('Contains reaction:', hasReaction)

  if (hasReaction) {
    // Export as RXN file
    const rxn = await getRxn('v2000')
    console.log('RXN:', rxn)
  }
}

// ============================================
// Example 10: Mode Switching and Zoom
// ============================================

export async function exampleModeAndZoom() {
  const {
    switchToMacromoleculesMode,
    switchToMoleculesMode,
    setZoom,
    setMode,
    exportImage,
  } = useKetcherApi()

  // Switch to macromolecules mode
  switchToMacromoleculesMode()

  // Set zoom level (0.2 - 4.0)
  setZoom(1.5)

  // Set specific mode (flex, snake, sequence)
  setMode('flex-layout-mode')

  // Export current view as image
  exportImage('png', { margin: 20 })
  exportImage('svg', { margin: 10 })
}

// ============================================
// Example 11: Monomer Library Management
// ============================================

export async function exampleLibraryManagement() {
  const {
    updateMonomersLibrary,
    replaceMonomersLibrary,
    sendCustomAction,
  } = useKetcherApi()

  // Update library with new monomers
  const newMonomers = {
    root_schema: 'https://lifescience.opensource.epam.com/ket/schema.json',
    structures: [],
  }

  await updateMonomersLibrary(newMonomers, {
    format: 'ket',
    shouldPersist: true,
    needDispatchLibraryUpdateEvent: true,
  })

  // Replace entire library
  await replaceMonomersLibrary(newMonomers, {
    format: 'ket',
  })

  // Send custom action
  sendCustomAction('my-custom-action')
}

// ============================================
// Example 12: Circular Layout
// ============================================

export async function exampleCircularLayout() {
  const { circularLayoutMonomers } = useKetcherApi()

  // Arrange monomers in circular pattern
  await circularLayoutMonomers()
  console.log('Circular layout applied')
}

// ============================================
// Example 13: Format Detection
// ============================================

import { identifyStructFormat, validateStructFormat } from '@/api'

export function exampleFormatDetection() {
  // Detect format from string
  const helmString = 'PEPTIDE1{A.R.S.G.K}$V2.0$$$'
  const detectedFormat = identifyStructFormat(helmString)
  console.log('Detected format:', detectedFormat)

  // Validate format
  const isValid = validateStructFormat(helmString, 'helm' as any)
  console.log('Is valid HELM:', isValid)
}

// ============================================
// Example 14: Vue Component Usage
// ============================================

/**
 * Example Vue component using the API
 * 
 * ```vue
 * <template>
 *   <div>
 *     <button @click="loadStructure" :disabled="!isInitialized">
 *       Load Structure
 *     </button>
 *     <button @click="exportAsKet" :disabled="!isInitialized">
 *       Export KET
 *     </button>
 *     <button @click="exportAsFasta" :disabled="!isInitialized">
 *       Export FASTA
 *     </button>
 *   </div>
 * </template>
 * 
 * <script setup lang="ts">
 * import { useKetcherApi } from '@/composables'
 * 
 * const {
 *   isInitialized,
 *   setMolecule,
 *   getKet,
 *   getFasta,
 * } = useKetcherApi()
 * 
 * async function loadStructure() {
 *   const ketString = `{
 *     "root_schema": "https://lifescience.opensource.epam.com/ket/schema.json",
 *     "structures": []
 *   }`
 *   await setMolecule(ketString)
 * }
 * 
 * async function exportAsKet() {
 *   const ket = await getKet()
 *   console.log('KET export:', ket)
 * }
 * 
 * async function exportAsFasta() {
 *   const fasta = await getFasta()
 *   console.log('FASTA export:', fasta)
 * }
 * </script>
 * ```
 */

// ============================================
// Example 15: Error Handling
// ============================================

export async function exampleErrorHandling() {
  const { getSmiles, layout } = useKetcherApi()

  try {
    // These operations throw errors in macromolecules mode
    const smiles = await getSmiles()
    console.log('SMILES:', smiles)
  } catch (error) {
    if (error instanceof Error) {
      console.error('SMILES export failed:', error.message)
      // Fallback to KET format
      console.log('Using KET format instead')
    }
  }

  try {
    await layout()
  } catch (error) {
    if (error instanceof Error) {
      console.error('Layout not available:', error.message)
    }
  }
}
