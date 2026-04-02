import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useModalStore } from '@/stores/modalStore'
import { ModalType } from '@/types'

describe('modalStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default state', () => {
    const store = useModalStore()
    
    expect(store.currentModal.isOpen).toBe(false)
    expect(store.currentModal.type).toBeNull()
    expect(store.isModalOpen).toBe(false)
  })

  it('should open modal with type and options', () => {
    const store = useModalStore()
    const mockOptions = { title: 'Test Modal' }
    
    store.openModal(ModalType.Save, mockOptions)
    
    expect(store.isModalOpen).toBe(true)
    expect(store.modalType).toBe(ModalType.Save)
    expect(store.currentModal.options).toEqual(mockOptions)
  })

  it('should close modal', () => {
    const store = useModalStore()
    store.openModal(ModalType.Open)
    
    store.closeModal()
    
    expect(store.isModalOpen).toBe(false)
    expect(store.modalType).toBeNull()
  })

  it('should execute onConfirm callback', () => {
    const store = useModalStore()
    const onConfirm = vi.fn()
    
    store.openModal(ModalType.Save, { onConfirm })
    store.confirmModal()
    
    expect(onConfirm).toHaveBeenCalled()
  })

  it('should execute onCancel callback', () => {
    const store = useModalStore()
    const onCancel = vi.fn()
    
    store.openModal(ModalType.Save, { onCancel })
    store.closeModal()
    
    expect(onCancel).toHaveBeenCalled()
  })

  it('should open confirm dialog', () => {
    const store = useModalStore()
    const onConfirm = vi.fn()
    
    store.openConfirmDialog({
      title: 'Confirm',
      message: 'Are you sure?',
      onConfirm,
    })
    
    expect(store.isModalOpen).toBe(true)
    expect(store.modalType).toBe(ModalType.Confirm)
  })

  it('should open error dialog', () => {
    const store = useModalStore()
    
    store.openErrorDialog('Something went wrong')
    
    expect(store.isModalOpen).toBe(true)
    expect(store.modalType).toBe(ModalType.Error)
  })

  it('should show and close error tooltip', () => {
    const store = useModalStore()
    
    store.showErrorTooltip('Error message')
    expect(store.errorTooltipText).toBe('Error message')
    
    store.closeErrorTooltip()
    expect(store.errorTooltipText).toBeNull()
  })
})
