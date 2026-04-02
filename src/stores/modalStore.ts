/**
 * Modal Store - Manages modal dialogs state
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ModalType } from '@/types'

export interface ModalOptions {
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  onConfirm?: () => void
  onCancel?: () => void
  data?: any
}

interface ModalState {
  isOpen: boolean
  type: ModalType | null
  options: ModalOptions
}

export const useModalStore = defineStore('modal', () => {
  // State
  const currentModal = ref<ModalState>({
    isOpen: false,
    type: null,
    options: {},
  })

  const errorTooltipText = ref<string | null>(null)

  // Modals queue for stacked modals
  const modalQueue = ref<Array<{ type: ModalType; options: ModalOptions }>>([])

  // Getters
  const isModalOpen = computed(() => currentModal.value.isOpen)
  const modalType = computed(() => currentModal.value.type)

  // Actions
  function openModal(type: ModalType, options: ModalOptions = {}) {
    currentModal.value = {
      isOpen: true,
      type,
      options,
    }
  }

  function closeModal() {
    const callback = currentModal.value.options.onCancel
    currentModal.value = {
      isOpen: false,
      type: null,
      options: {},
    }
    callback?.()
  }

  function confirmModal() {
    const callback = currentModal.value.options.onConfirm
    currentModal.value = {
      isOpen: false,
      type: null,
      options: {},
    }
    callback?.()
  }

  function showErrorTooltip(text: string) {
    errorTooltipText.value = text
  }

  function closeErrorTooltip() {
    errorTooltipText.value = null
  }

  function openConfirmDialog(options: {
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    onConfirm: () => void
    onCancel?: () => void
  }) {
    openModal(ModalType.Confirm, {
      title: options.title,
      message: options.message,
      confirmText: options.confirmText || '确认',
      cancelText: options.cancelText || '取消',
      onConfirm: options.onConfirm,
      onCancel: options.onCancel,
    })
  }

  function openErrorDialog(message: string, title = '错误') {
    openModal(ModalType.Error, {
      title,
      message,
    })
  }

  function openOpenDialog() {
    openModal(ModalType.Open, {})
  }

  function openSaveDialog() {
    openModal(ModalType.Save, {})
  }

  function openSettingsDialog() {
    openModal(ModalType.Settings, {})
  }

  function openAboutDialog() {
    openModal(ModalType.About, {})
  }

  return {
    // State
    currentModal,
    errorTooltipText,
    modalQueue,

    // Getters
    isModalOpen,
    modalType,

    // Actions
    openModal,
    closeModal,
    confirmModal,
    showErrorTooltip,
    closeErrorTooltip,
    openConfirmDialog,
    openErrorDialog,
    openOpenDialog,
    openSaveDialog,
    openSettingsDialog,
    openAboutDialog,
  }
})