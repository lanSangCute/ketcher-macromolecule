import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLibraryStore } from '@/stores/libraryStore'
import { MonomerClass } from '@/types'

describe('libraryStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default state', () => {
    const store = useLibraryStore()
    
    expect(store.monomers).toEqual([])
    expect(store.rnaPresets).toEqual([])
    expect(store.favorites.size).toBe(0)
    expect(store.filter.search).toBe('')
    expect(store.filter.class).toBe('all')
    expect(store.isLoading).toBe(false)
  })

  it('should set monomers', () => {
    const store = useLibraryStore()
    const mockMonomers = [
      { id: '1', props: { MonomerName: 'Test1', MonomerClass: MonomerClass.PEPTIDE } },
      { id: '2', props: { MonomerName: 'Test2', MonomerClass: MonomerClass.RNA } },
    ] as any
    
    store.setMonomers(mockMonomers)
    expect(store.monomers).toHaveLength(2)
    expect(store.monomers).toEqual(mockMonomers)
  })

  it('should add monomers to existing list', () => {
    const store = useLibraryStore()
    store.setMonomers([
      { id: '1', props: { MonomerName: 'Test1', MonomerClass: MonomerClass.PEPTIDE } }
    ] as any)
    
    store.addMonomers([
      { id: '2', props: { MonomerName: 'Test2', MonomerClass: MonomerClass.RNA } }
    ] as any)
    expect(store.monomers).toHaveLength(2)
  })

  it('should clear monomers', () => {
    const store = useLibraryStore()
    store.setMonomers([
      { id: '1', props: { MonomerName: 'Test1', MonomerClass: MonomerClass.PEPTIDE } }
    ] as any)
    
    store.clearMonomers()
    expect(store.monomers).toHaveLength(0)
  })

  it('should toggle favorites', () => {
    const store = useLibraryStore()
    const monomerId = 'test-monomer-123'
    
    expect(store.isFavorite(monomerId)).toBe(false)
    
    store.toggleFavorite(monomerId)
    expect(store.isFavorite(monomerId)).toBe(true)
    
    store.toggleFavorite(monomerId)
    expect(store.isFavorite(monomerId)).toBe(false)
  })

  it('should set search filter', () => {
    const store = useLibraryStore()
    
    store.setSearch('peptide')
    expect(store.filter.search).toBe('peptide')
  })

  it('should set class filter', () => {
    const store = useLibraryStore()
    
    store.setClassFilter(MonomerClass.RNA)
    expect(store.filter.class).toBe(MonomerClass.RNA)
  })

  it('should compute filtered monomers by search', () => {
    const store = useLibraryStore()
    store.setMonomers([
      { id: '1', props: { MonomerName: 'Peptide A', MonomerClass: MonomerClass.PEPTIDE } },
      { id: '2', props: { MonomerName: 'RNA Base', MonomerClass: MonomerClass.RNA } },
      { id: '3', props: { MonomerName: 'Sugar', MonomerClass: MonomerClass.SUGAR } },
    ] as any)
    
    store.setSearch('peptide')
    expect(store.filteredMonomers).toHaveLength(1)
    expect(store.filteredMonomers[0].props.MonomerName).toContain('Peptide')
  })

  it('should compute filtered monomers by class', () => {
    const store = useLibraryStore()
    store.setMonomers([
      { id: '1', props: { MonomerName: 'Peptide', MonomerClass: MonomerClass.PEPTIDE } },
      { id: '2', props: { MonomerName: 'RNA Base', MonomerClass: MonomerClass.RNA } },
      { id: '3', props: { MonomerName: 'Sugar', MonomerClass: MonomerClass.SUGAR } },
    ] as any)
    
    store.setClassFilter(MonomerClass.RNA)
    expect(store.filteredMonomers).toHaveLength(1)
    expect(store.filteredMonomers[0].props.MonomerClass).toBe(MonomerClass.RNA)
  })

  it('should group monomers by class', () => {
    const store = useLibraryStore()
    store.setMonomers([
      { id: '1', props: { MonomerName: 'Peptide A', MonomerClass: MonomerClass.PEPTIDE } },
      { id: '2', props: { MonomerName: 'Peptide B', MonomerClass: MonomerClass.PEPTIDE } },
      { id: '3', props: { MonomerName: 'RNA Base', MonomerClass: MonomerClass.RNA } },
    ] as any)
    
    const grouped = store.groupedMonomers
    expect(grouped[MonomerClass.PEPTIDE]).toHaveLength(2)
    expect(grouped[MonomerClass.RNA]).toHaveLength(1)
  })
})
