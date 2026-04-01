/**
 * Library Store - Manages the monomer library state
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { MonomerItem, RNAPreset, MonomerClass } from '@/types'

export interface LibraryFilter {
  search: string
  class: MonomerClass | 'all'
  favorites: boolean
}

export const useLibraryStore = defineStore('library', () => {
  // State
  const monomers = ref<MonomerItem[]>([])
  const rnaPresets = ref<RNAPreset[]>([])
  const favorites = ref<Set<string>>(new Set())
  const filter = ref<LibraryFilter>({
    search: '',
    class: 'all',
    favorites: false,
  })
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

  // Getters
  const filteredMonomers = computed(() => {
    let result = monomers.value

    // Filter by class
    if (filter.value.class !== 'all') {
      result = result.filter(m => m.props.MonomerClass === filter.value.class)
    }

    // Filter by search
    if (filter.value.search) {
      const search = filter.value.search.toLowerCase()
      result = result.filter(m =>
        m.props.MonomerName.toLowerCase().includes(search) ||
        m.props.aliasHELM?.toLowerCase().includes(search) ||
        m.props.naturalAnalogShort?.toLowerCase().includes(search)
      )
    }

    // Filter by favorites
    if (filter.value.favorites) {
      result = result.filter(m => favorites.value.has(m.id))
    }

    return result
  })

  const groupedMonomers = computed(() => {
    const groups: Record<string, MonomerItem[]> = {}

    for (const monomer of filteredMonomers.value) {
      const cls = monomer.props.MonomerClass
      if (!groups[cls]) {
        groups[cls] = []
      }
      groups[cls].push(monomer)
    }

    return groups
  })

  const monomerCount = computed(() => monomers.value.length)
  const rnaPresetCount = computed(() => rnaPresets.value.length)

  // Actions
  function setMonomers(newMonomers: MonomerItem[]) {
    monomers.value = newMonomers
  }

  function addMonomers(newMonomers: MonomerItem[]) {
    // Merge with existing, avoiding duplicates
    const existingIds = new Set(monomers.value.map(m => m.id))
    const toAdd = newMonomers.filter(m => !existingIds.has(m.id))
    monomers.value.push(...toAdd)
  }

  function updateMonomer(updatedMonomer: MonomerItem) {
    const index = monomers.value.findIndex(m => m.id === updatedMonomer.id)
    if (index !== -1) {
      monomers.value[index] = updatedMonomer
    }
  }

  function removeMonomer(id: string) {
    const index = monomers.value.findIndex(m => m.id === id)
    if (index !== -1) {
      monomers.value.splice(index, 1)
    }
  }

  function clearMonomers() {
    monomers.value = []
  }

  function setRNAPresets(presets: RNAPreset[]) {
    rnaPresets.value = presets
  }

  function setFilter(newFilter: Partial<LibraryFilter>) {
    filter.value = { ...filter.value, ...newFilter }
  }

  function setSearch(search: string) {
    filter.value.search = search
  }

  function setClassFilter(cls: MonomerClass | 'all') {
    filter.value.class = cls
  }

  function toggleFavoritesFilter() {
    filter.value.favorites = !filter.value.favorites
  }

  function toggleFavorite(id: string) {
    if (favorites.value.has(id)) {
      favorites.value.delete(id)
    } else {
      favorites.value.add(id)
    }
  }

  function isFavorite(id: string): boolean {
    return favorites.value.has(id)
  }

  function setLoading(loading: boolean) {
    isLoading.value = loading
  }

  function setError(errorMsg: string | null) {
    error.value = errorMsg
  }

  function getMonomerById(id: string): MonomerItem | undefined {
    return monomers.value.find(m => m.id === id)
  }

  function getMonomerByHELMAlias(alias: string): MonomerItem | undefined {
    return monomers.value.find(m => m.props.aliasHELM === alias)
  }

  return {
    // State
    monomers,
    rnaPresets,
    favorites,
    filter,
    isLoading,
    error,

    // Getters
    filteredMonomers,
    groupedMonomers,
    monomerCount,
    rnaPresetCount,

    // Actions
    setMonomers,
    addMonomers,
    updateMonomer,
    removeMonomer,
    clearMonomers,
    setRNAPresets,
    setFilter,
    setSearch,
    setClassFilter,
    toggleFavoritesFilter,
    toggleFavorite,
    isFavorite,
    setLoading,
    setError,
    getMonomerById,
    getMonomerByHELMAlias,
  }
})