import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ref } from 'vue'
import { KetcherApi, identifyStructFormat } from '@/api/ketcherApi'
import { ImportFormat } from '@/types'

describe('KetcherApi', () => {
  let mockKetcher: any
  let ketcherRef: ReturnType<typeof ref>
  let api: KetcherApi

  beforeEach(() => {
    mockKetcher = {
      editor: {
        struct: () => ({ mock: 'struct' }),
      },
      getSmiles: vi.fn(),
      getExtendedSmiles: vi.fn(),
      getMolfile: vi.fn(),
      getKet: vi.fn(),
      setMolecule: vi.fn(),
      layout: vi.fn(),
    }
    ketcherRef = ref(mockKetcher)
    api = new KetcherApi(ketcherRef)
  })

  it('should initialize with ketcher instance', () => {
    expect(api.isInitialized()).toBe(true)
  })

  it('should check initialization', () => {
    const uninitRef = ref(null)
    const uninitApi = new KetcherApi(uninitRef)
    expect(uninitApi.isInitialized()).toBe(false)
  })

  describe('structure export', () => {
    it('should get SMILES', async () => {
      mockKetcher.getSmiles.mockResolvedValue('CCO')
      
      const result = await api.getSmiles()
      
      expect(result).toBe('CCO')
      expect(mockKetcher.getSmiles).toHaveBeenCalled()
    })

    it('should get extended SMILES', async () => {
      mockKetcher.getExtendedSmiles.mockResolvedValue('C[C@H](O)C(=O)O')
      
      const result = await api.getExtendedSmiles()
      
      expect(result).toBe('C[C@H](O)C(=O)O')
      expect(mockKetcher.getExtendedSmiles).toHaveBeenCalled()
    })

    it('should get Molfile', async () => {
      mockKetcher.getMolfile.mockResolvedValue('molfile content')
      
      const result = await api.getMolfile()
      
      expect(result).toBe('molfile content')
      expect(mockKetcher.getMolfile).toHaveBeenCalled()
    })

    it('should get KET format', async () => {
      mockKetcher.getKet.mockResolvedValue({ roots: [] })
      
      const result = await api.getKet()
      
      expect(result).toEqual({ roots: [] })
      expect(mockKetcher.getKet).toHaveBeenCalled()
    })
  })

  describe('structure import', () => {
    it('should set molecule', async () => {
      mockKetcher.setMolecule.mockResolvedValue(undefined)
      
      await api.setMolecule('CCO')
      
      expect(mockKetcher.setMolecule).toHaveBeenCalledWith('CCO', undefined)
    })

    it('should set molecule with options', async () => {
      mockKetcher.setMolecule.mockResolvedValue(undefined)
      const options = { position: { x: 0, y: 0 } }
      
      await api.setMolecule('CCO', options)
      
      expect(mockKetcher.setMolecule).toHaveBeenCalledWith('CCO', options)
    })
  })

  describe('editing operations', () => {
    it('should layout structure', async () => {
      mockKetcher.layout.mockResolvedValue(undefined)
      
      await api.layout()
      
      expect(mockKetcher.layout).toHaveBeenCalled()
    })
  })

  describe('format identification', () => {
    it('should identify SMILES format', () => {
      expect(identifyStructFormat('CCO')).toBe(ImportFormat.SMILES)
      expect(identifyStructFormat('C[C@H](O)C(=O)O')).toBe(ImportFormat.SMILES)
    })

    it('should identify Molfile format', () => {
      const molfile = `
  Mrv2007
  0  0  0     0  0            999 V3000
M  END
      `
      expect(identifyStructFormat(molfile)).toBe(ImportFormat.MOLFILE)
    })

    it('should identify KET format', () => {
      const ket = JSON.stringify({ roots: [], rgroups: [] })
      expect(identifyStructFormat(ket)).toBe(ImportFormat.KET)
    })

    it('should identify FASTA format', () => {
      const fasta = `>sequence
ACDEFGHIKLMNPQRSTVWY
      `
      expect(identifyStructFormat(fasta)).toBe(ImportFormat.FASTA)
    })

    it('should identify HELM format', () => {
      const helm = 'RNA1{[A]}$$$$V2.0'
      expect(identifyStructFormat(helm)).toBe(ImportFormat.HELM)
    })
  })
})
