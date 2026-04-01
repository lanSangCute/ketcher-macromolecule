<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="width"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <slot />
    <template #footer v-if="showFooter">
      <el-button @click="handleCancel">{{ cancelText }}</el-button>
      <el-button type="primary" @click="handleConfirm">{{ confirmText }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useModalStore } from '@/stores'

const modalStore = useModalStore()

const visible = computed({
  get: () => modalStore.isModalOpen,
  set: (value) => {
    if (!value) {
      modalStore.closeModal()
    }
  },
})

const title = computed(() => modalStore.currentModal.options.title || '')
const showFooter = computed(() => modalStore.modalType === 'confirm' as any)
const confirmText = computed(() => modalStore.currentModal.options.confirmText || '确认')
const cancelText = computed(() => modalStore.currentModal.options.cancelText || '取消')
const width = computed(() => '500px')

function handleClose() {
  modalStore.closeModal()
}

function handleCancel() {
  modalStore.closeModal()
}

function handleConfirm() {
  modalStore.confirmModal()
}
</script>