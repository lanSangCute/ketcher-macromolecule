/**
 * useKetcherApi Composable - Vue 3 integration for Ketcher API
 * 
 * Provides reactive access to Ketcher API methods in Vue components.
 * 
 * Usage:
 * ```typescript
 * import { useKetcherApi } from '@/api'
 * 
 * const {
 *   // Structure import
 *   setMolecule,
 *   addFragment,
 *   setHelm,
 *   // Structure export
 *   getSmiles,
 *   getMolfile,
 *   getKet,
 *   getFasta,
 *   getSequence,
 *   getIdt,
 *   getAxoLabs,
 *   getInchi,
 *   getInChIKey,
 *   // Operations
 *   layout,
 *   calculate,
 *   recognize,
 *   generateImage,
 *   // Utils
 *   isInitialized,
 *   setZoom,
 *   exportImage,
 * } = useKetcherApi()
 * ```
 */

import { computed, type Ref, inject } from 'vue'
import { KetcherApi, createKetcherApi } from '@/api'
import { KetcherKey } from './useKetcher'

export interface UseKetcherApiReturn {
  // State
  ketcher: Ref<any | null>
  api: KetcherApi | null
  isInitialized: Ref<boolean>

  // Structure Import Methods
  setMolecule: KetcherApi['setMolecule']
  addFragment: KetcherApi['addFragment']
  setHelm: KetcherApi['setHelm']

  // Structure Export Methods - SMILES
  getSmiles: KetcherApi['getSmiles']
  getExtendedSmiles: KetcherApi['getExtendedSmiles']

  // Structure Export Methods - Molfile
  getMolfile: KetcherApi['getMolfile']
  getRxn: KetcherApi['getRxn']

  // Structure Export Methods - KET
  getKet: KetcherApi['getKet']

  // Structure Export Methods - Sequences
  getFasta: KetcherApi['getFasta']
  getSequence: KetcherApi['getSequence']

  // Structure Export Methods - IDT/AxoLabs
  getIdt: KetcherApi['getIdt']
  getAxoLabs: KetcherApi['getAxoLabs']

  // Structure Export Methods - InChI
  getInchi: KetcherApi['getInchi']
  getInChIKey: KetcherApi['getInChIKey']

  // Editor Operations
  layout: KetcherApi['layout']
  calculate: KetcherApi['calculate']
  recognize: KetcherApi['recognize']
  generateImage: KetcherApi['generateImage']

  // Utility Methods
  containsReaction: KetcherApi['containsReaction']
  isQueryStructureSelected: KetcherApi['isQueryStructureSelected']
  setZoom: KetcherApi['setZoom']
  setMode: KetcherApi['setMode']
  exportImage: KetcherApi['exportImage']
  switchToMacromoleculesMode: KetcherApi['switchToMacromoleculesMode']
  switchToMoleculesMode: KetcherApi['switchToMoleculesMode']
  updateMonomersLibrary: KetcherApi['updateMonomersLibrary']
  replaceMonomersLibrary: KetcherApi['replaceMonomersLibrary']
  sendCustomAction: KetcherApi['sendCustomAction']
  circularLayoutMonomers: KetcherApi['circularLayoutMonomers']
}

/**
 * Main composable for accessing Ketcher API
 * Injects Ketcher instance from parent component and wraps it in API class
 */
export function useKetcherApi(): UseKetcherApiReturn {
  // Inject Ketcher instance from KetcherProvider
  const ketcher = inject<Ref<any | null>>(KetcherKey)

  if (!ketcher) {
    console.warn(
      'Ketcher instance not found. Make sure KetcherProvider is set up in parent component.'
    )
  }

  // Create API instance
  const api = ketcher ? createKetcherApi(ketcher) : null

  // Computed state
  const isInitialized = computed(() => {
    return api?.isInitialized() ?? false
  })

  // Return API methods with error handling
  return {
    // State
    ketcher: ketcher ?? { value: null },
    api,
    isInitialized,

    // Structure Import Methods
    setMolecule: async (structStr, options) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.setMolecule(structStr, options)
    },
    addFragment: async (structStr, options) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.addFragment(structStr, options)
    },
    setHelm: async (helmStr) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.setHelm(helmStr)
    },

    // Structure Export Methods - SMILES
    getSmiles: async (isExtended) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getSmiles(isExtended)
    },
    getExtendedSmiles: async () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getExtendedSmiles()
    },

    // Structure Export Methods - Molfile
    getMolfile: async (format) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getMolfile(format)
    },
    getRxn: async (format) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getRxn(format)
    },

    // Structure Export Methods - KET
    getKet: async () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getKet()
    },

    // Structure Export Methods - Sequences
    getFasta: async () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getFasta()
    },
    getSequence: async (format) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getSequence(format)
    },

    // Structure Export Methods - IDT/AxoLabs
    getIdt: async () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getIdt()
    },
    getAxoLabs: async () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getAxoLabs()
    },

    // Structure Export Methods - InChI
    getInchi: async (withAuxInfo) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getInchi(withAuxInfo)
    },
    getInChIKey: async () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.getInChIKey()
    },

    // Editor Operations
    layout: async () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.layout()
    },
    calculate: async (options) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.calculate(options)
    },
    recognize: async (image, version) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.recognize(image, version)
    },
    generateImage: async (data, options) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.generateImage(data, options)
    },

    // Utility Methods
    containsReaction: () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.containsReaction()
    },
    isQueryStructureSelected: () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.isQueryStructureSelected()
    },
    setZoom: (value) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.setZoom(value)
    },
    setMode: (mode) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.setMode(mode)
    },
    exportImage: (format, params) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.exportImage(format, params)
    },
    switchToMacromoleculesMode: () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.switchToMacromoleculesMode()
    },
    switchToMoleculesMode: () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.switchToMoleculesMode()
    },
    updateMonomersLibrary: async (data, params) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.updateMonomersLibrary(data, params)
    },
    replaceMonomersLibrary: async (data, params) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.replaceMonomersLibrary(data, params)
    },
    sendCustomAction: (name) => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.sendCustomAction(name)
    },
    circularLayoutMonomers: async () => {
      if (!api) throw new Error('Ketcher not initialized')
      return api.circularLayoutMonomers()
    },
  }
}

/**
 * Direct API access without injection
 * Use when you have a direct reference to Ketcher instance
 * 
 * @param ketcherRef - Vue ref containing Ketcher instance
 */
export function useKetcherApiDirect(ketcherRef: Ref<any | null>): UseKetcherApiReturn {
  const api = createKetcherApi(ketcherRef)

  const isInitialized = computed(() => api.isInitialized())

  return {
    // State
    ketcher: ketcherRef,
    api,
    isInitialized,

    // Structure Import Methods
    setMolecule: (structStr, options) => api.setMolecule(structStr, options),
    addFragment: (structStr, options) => api.addFragment(structStr, options),
    setHelm: (helmStr) => api.setHelm(helmStr),

    // Structure Export Methods - SMILES
    getSmiles: (isExtended) => api.getSmiles(isExtended),
    getExtendedSmiles: () => api.getExtendedSmiles(),

    // Structure Export Methods - Molfile
    getMolfile: (format) => api.getMolfile(format),
    getRxn: (format) => api.getRxn(format),

    // Structure Export Methods - KET
    getKet: () => api.getKet(),

    // Structure Export Methods - Sequences
    getFasta: () => api.getFasta(),
    getSequence: (format) => api.getSequence(format),

    // Structure Export Methods - IDT/AxoLabs
    getIdt: () => api.getIdt(),
    getAxoLabs: () => api.getAxoLabs(),

    // Structure Export Methods - InChI
    getInchi: (withAuxInfo) => api.getInchi(withAuxInfo),
    getInChIKey: () => api.getInChIKey(),

    // Editor Operations
    layout: () => api.layout(),
    calculate: (options) => api.calculate(options),
    recognize: (image, version) => api.recognize(image, version),
    generateImage: (data, options) => api.generateImage(data, options),

    // Utility Methods
    containsReaction: () => api.containsReaction(),
    isQueryStructureSelected: () => api.isQueryStructureSelected(),
    setZoom: (value) => api.setZoom(value),
    setMode: (mode) => api.setMode(mode),
    exportImage: (format, params) => api.exportImage(format, params),
    switchToMacromoleculesMode: () => api.switchToMacromoleculesMode(),
    switchToMoleculesMode: () => api.switchToMoleculesMode(),
    updateMonomersLibrary: (data, params) => api.updateMonomersLibrary(data, params),
    replaceMonomersLibrary: (data, params) => api.replaceMonomersLibrary(data, params),
    sendCustomAction: (name) => api.sendCustomAction(name),
    circularLayoutMonomers: () => api.circularLayoutMonomers(),
  }
}
