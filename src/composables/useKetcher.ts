/**
 * Ketcher Composable - Manages Ketcher instance lifecycle
 *
 * Integrates with real ketcher-core and ketcher-standalone packages
 */

import { ref, shallowRef, computed, onMounted, onUnmounted, inject, type InjectionKey, type Ref } from 'vue'
import { useEditorStore } from '@/stores'

// Injection key for Ketcher instance
export const KetcherKey: InjectionKey<Ref<any | null>> = Symbol('ketcher')

export interface UseKetcherOptions {
  autoInit?: boolean
  structServiceProvider?: any
  onInit?: (ketcher: any) => void
  onError?: (error: Error) => void
}

// Lazy load ketcher-core modules
let KetcherClass: any = null
let StandaloneStructServiceProvider: any = null

async function loadKetcherModules() {
  if (!KetcherClass) {
    // Import from ketcher-core
    const ketcherCore = await import('ketcher-core')
    KetcherClass = ketcherCore.Ketcher
  }

  if (!StandaloneStructServiceProvider) {
    // Import from ketcher-standalone
    const ketcherStandalone = await import('ketcher-standalone')
    StandaloneStructServiceProvider = ketcherStandalone.StandaloneStructServiceProvider
  }

  return { Ketcher: KetcherClass, StandaloneStructServiceProvider }
}

export function useKetcher(options: UseKetcherOptions = {}) {
  const { autoInit = true, structServiceProvider, onInit, onError } = options

  const ketcher = shallowRef<any | null>(null)
  const isLoading = ref(false)
  const error = ref<Error | null>(null)
  const isInitialized = computed(() => ketcher.value !== null)

  const editorStore = useEditorStore()

  async function initialize() {
    if (ketcher.value) {
      return ketcher.value
    }

    isLoading.value = true
    error.value = null

    try {
      // Load ketcher modules
      const { Ketcher, StandaloneStructServiceProvider: StandaloneProvider } = await loadKetcherModules()

      // Create struct service provider
      const provider = structServiceProvider || new StandaloneProvider()

      // Create Ketcher instance
      const ketcherInstance = new Ketcher(provider)

      ketcher.value = ketcherInstance
      editorStore.setReady(true)
      editorStore.initKetcherId(ketcherInstance.id)

      onInit?.(ketcherInstance)

      return ketcherInstance
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err))
      error.value = errorObj
      console.error('Failed to initialize Ketcher:', errorObj)
      onError?.(errorObj)
      throw errorObj
    } finally {
      isLoading.value = false
    }
  }

  function destroy() {
    ketcher.value = null
    isLoading.value = false
    error.value = null
    editorStore.destroyEditor()
  }

  function reset() {
    destroy()
    if (autoInit) {
      initialize()
    }
  }

  onMounted(() => {
    if (autoInit) {
      initialize()
    }
  })

  onUnmounted(() => {
    destroy()
  })

  return {
    ketcher,
    isLoading,
    error,
    isInitialized,
    initialize,
    destroy,
    reset,
  }
}

/**
 * Composable to inject the Ketcher instance from parent component
 */
export function useKetcherInject() {
  const ketcher = inject(KetcherKey)

  if (!ketcher) {
    console.warn('Ketcher instance not provided. Make sure to use KetcherProvider in parent component.')
  }

  return {
    ketcher,
    isReady: computed(() => !!ketcher?.value),
  }
}

/**
 * Provide Ketcher instance to child components
 */
export function useKetcherProvide(ketcherRef: Ref<any | null>) {
  return {
    provide: (app: any) => {
      app.provide(KetcherKey, ketcherRef)
    },
  }
}

/**
 * Ketcher API wrapper - provides convenient access to Ketcher methods
 */
export function useKetcherApi() {
  const { ketcher } = useKetcherInject()

  // Structure export methods
  async function getSmiles(isExtended = false): Promise<string> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.getSmiles(isExtended)
  }

  async function getMolfile(format: 'v2000' | 'v3000' = 'v2000'): Promise<string> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.getMolfile(format)
  }

  async function getKet(): Promise<string> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.getKet()
  }

  async function getFasta(): Promise<string> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.getFasta()
  }

  async function getSequence(format: '1-letter' | '3-letter' = '1-letter'): Promise<string> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.getSequence(format)
  }

  async function getInchi(): Promise<string> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.getInchi()
  }

  // Structure import methods
  async function setMolecule(struct: string, options?: { position?: { x: number; y: number }; needZoom?: boolean }): Promise<void> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.setMolecule(struct, options)
  }

  async function addFragment(struct: string, options?: { position?: { x: number; y: number } }): Promise<void> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.addFragment(struct, options)
  }

  async function setHelm(helmStr: string): Promise<void> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.setHelm(helmStr)
  }

  // Editor operations
  async function layout(): Promise<void> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.layout()
  }

  async function calculate(): Promise<any> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.calculate()
  }

  async function circularLayoutMonomers(): Promise<void> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.circularLayoutMonomers()
  }

  // Zoom
  function setZoom(value: number): void {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    ketcher.value.setZoom(value)
  }

  // Mode switching
  function switchToMacromoleculesMode(): void {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    ketcher.value.switchToMacromoleculesMode()
  }

  function switchToMoleculesMode(): void {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    ketcher.value.switchToMoleculesMode()
  }

  // Monomer library
  async function updateMonomersLibrary(data: string | object, params?: { format?: 'ket' | 'sdf'; shouldPersist?: boolean }): Promise<void> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.updateMonomersLibrary(data, params)
  }

  async function replaceMonomersLibrary(data: string | object, params?: { format?: 'ket' | 'sdf'; shouldPersist?: boolean }): Promise<void> {
    if (!ketcher?.value) throw new Error('Ketcher not initialized')
    return ketcher.value.replaceMonomersLibrary(data, params)
  }

  return {
    ketcher,
    // Export
    getSmiles,
    getMolfile,
    getKet,
    getFasta,
    getSequence,
    getInchi,
    // Import
    setMolecule,
    addFragment,
    setHelm,
    // Operations
    layout,
    calculate,
    circularLayoutMonomers,
    setZoom,
    switchToMacromoleculesMode,
    switchToMoleculesMode,
    updateMonomersLibrary,
    replaceMonomersLibrary,
  }
}