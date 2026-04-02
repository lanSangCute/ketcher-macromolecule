<template>
  <div class="modal-container">
    <!-- Open Dialog -->
    <OpenDialog
      v-model:visible="openDialogVisible"
      @confirm="handleOpenConfirm"
      @cancel="handleOpenCancel"
    />

    <!-- Save Dialog -->
    <SaveDialog
      v-model:visible="saveDialogVisible"
      @confirm="handleSaveConfirm"
      @cancel="handleSaveCancel"
    />

    <!-- Settings Dialog -->
    <SettingsDialog
      v-model:visible="settingsDialogVisible"
      @confirm="handleSettingsConfirm"
      @cancel="handleSettingsCancel"
    />

    <!-- About Dialog -->
    <AboutDialog
      v-model:visible="aboutDialogVisible"
    />

    <!-- Generic Confirm Dialog -->
    <el-dialog
      v-if="modalType === ModalType.Confirm"
      v-model="genericDialogVisible"
      :title="currentModal.options.title || '确认'"
      width="400px"
      :close-on-click-modal="false"
      @close="handleGenericClose"
    >
      <p class="confirm-message">
        {{ currentModal.options.message || '' }}
      </p>
      <template #footer>
        <el-button @click="handleGenericCancel">
          {{ currentModal.options.cancelText || '取消' }}
        </el-button>
        <el-button type="primary" @click="handleGenericConfirm">
          {{ currentModal.options.confirmText || '确认' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- Error Dialog -->
    <el-dialog
      v-if="modalType === ModalType.Error"
      v-model="errorDialogVisible"
      :title="currentModal.options.title || '错误'"
      width="400px"
      :close-on-click-modal="false"
      @close="handleErrorClose"
    >
      <div class="error-content">
        <el-icon :size="48" color="var(--el-color-danger)">
          <CircleClose />
        </el-icon>
        <p class="error-message">
          {{ currentModal.options.message || '发生错误' }}
        </p>
      </div>
      <template #footer>
        <el-button type="primary" @click="handleErrorClose">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { CircleClose } from '@element-plus/icons-vue'
import { useModalStore } from '@/stores'
import { ModalType } from '@/types'

// Import dialog components
import OpenDialog from './OpenDialog.vue'
import SaveDialog from './SaveDialog.vue'
import SettingsDialog from './SettingsDialog.vue'
import AboutDialog from './AboutDialog.vue'

const modalStore = useModalStore()

// Dialog visibility state
const openDialogVisible = ref(false)
const saveDialogVisible = ref(false)
const settingsDialogVisible = ref(false)
const aboutDialogVisible = ref(false)
const genericDialogVisible = ref(false)
const errorDialogVisible = ref(false)

const modalType = computed(() => modalStore.modalType)
const currentModal = computed(() => modalStore.currentModal)

// Watch for modal type changes and open corresponding dialogs
watch(
  () => modalStore.isModalOpen,
  (isOpen) => {
    if (!isOpen) {
      // Close all dialogs when modal is closed
      openDialogVisible.value = false
      saveDialogVisible.value = false
      settingsDialogVisible.value = false
      aboutDialogVisible.value = false
      genericDialogVisible.value = false
      errorDialogVisible.value = false
      return
    }

    // Open the appropriate dialog based on type
    const type = modalStore.modalType
    switch (type) {
      case ModalType.Open:
        openDialogVisible.value = true
        break
      case ModalType.Save:
        saveDialogVisible.value = true
        break
      case ModalType.Settings:
        settingsDialogVisible.value = true
        break
      case ModalType.About:
        aboutDialogVisible.value = true
        break
      case ModalType.Confirm:
        genericDialogVisible.value = true
        break
      case ModalType.Error:
        errorDialogVisible.value = true
        break
      default:
        console.warn('Unknown modal type:', type)
    }
  }
)

// Open Dialog handlers
function handleOpenConfirm(file: File, format: string) {
  modalStore.closeModal()
  // Emit event or handle file opening
  console.log('Opening file:', file.name, 'Format:', format)
}

function handleOpenCancel() {
  modalStore.closeModal()
}

// Save Dialog handlers
function handleSaveConfirm(filename: string, format: string, options: any) {
  modalStore.closeModal()
  // Emit event or handle file saving
  console.log('Saving file:', filename, 'Format:', format, 'Options:', options)
}

function handleSaveCancel() {
  modalStore.closeModal()
}

// Settings Dialog handlers
function handleSettingsConfirm(settings: any) {
  modalStore.closeModal()
  // Apply settings
  console.log('Settings saved:', settings)
}

function handleSettingsCancel() {
  modalStore.closeModal()
}

// Generic Confirm Dialog handlers
function handleGenericConfirm() {
  modalStore.confirmModal()
}

function handleGenericCancel() {
  modalStore.closeModal()
}

function handleGenericClose() {
  modalStore.closeModal()
}

// Error Dialog handlers
function handleErrorClose() {
  modalStore.closeModal()
}
</script>

<style scoped>
.modal-container {
  position: relative;
}

.confirm-message {
  margin: 0;
  padding: 16px 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--el-text-color-regular);
}

.error-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px 0;
}

.error-message {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--el-text-color-regular);
  text-align: center;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .confirm-message,
  .error-message {
    color: var(--el-text-color-primary);
  }
}
</style>