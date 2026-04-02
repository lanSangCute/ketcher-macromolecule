<template>
  <el-dialog
    v-model="dialogVisible"
    title="打开文件"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="open-dialog">
      <!-- File Upload Area -->
      <el-upload
        ref="uploadRef"
        class="file-upload-area"
        drag
        :auto-upload="false"
        :limit="1"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove"
        accept=".ket,.mol,.sdf,.smi,.smiles,.fasta,.fa,.seq,.helm,.idt,.txt,.json,.xml,.cml,.cdxml"
      >
        <el-icon class="el-icon--upload">
          <UploadFilled />
        </el-icon>
        <div class="el-upload__text">
          拖拽文件到此处或<em>点击选择</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持格式：KET, MOL, SDF, SMILES, FASTA, HELM, IDT, SEQUENCE, CML, CDXML
          </div>
        </template>
      </el-upload>

      <!-- File Info Preview -->
      <div v-if="selectedFile" class="file-preview">
        <el-divider content-position="left">文件预览</el-divider>
        <div class="file-info">
          <el-icon><Document /></el-icon>
          <span class="file-name">{{ selectedFile.name }}</span>
          <span class="file-size">{{ formatFileSize(selectedFile.size) }}</span>
        </div>
        <div class="format-info">
          <el-tag :type="formatTagType" size="small">
            {{ detectedFormat || '自动检测' }}
          </el-tag>
        </div>
        <div v-if="previewText" class="preview-text">
          <el-input
            v-model="previewText"
            type="textarea"
            :rows="6"
            readonly
            placeholder="文件预览"
          />
        </div>
      </div>

      <!-- Format Selection (Optional) -->
      <div class="format-selection">
        <el-form :inline="true">
          <el-form-item label="文件格式">
            <el-select v-model="selectedFormat" placeholder="自动检测" style="width: 200px">
              <el-option label="自动检测" value="auto" />
              <el-option label="KET (Ketcher)" value="ket" />
              <el-option label="Molfile V2000" value="mol" />
              <el-option label="Molfile V3000" value="mol-v3000" />
              <el-option label="SMILES" value="smiles" />
              <el-option label="Extended SMILES" value="extended-smiles" />
              <el-option label="FASTA" value="fasta" />
              <el-option label="Sequence (1-letter)" value="sequence-1" />
              <el-option label="Sequence (3-letter)" value="sequence-3" />
              <el-option label="HELM" value="helm" />
              <el-option label="IDT" value="idt" />
              <el-option label="CML" value="cml" />
              <el-option label="CDXML" value="cdxml" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button
          type="primary"
          :disabled="!selectedFile"
          :loading="isLoading"
          @click="handleConfirm"
        >
          打开
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { UploadFilled, Document } from '@element-plus/icons-vue'
import type { UploadInstance, UploadUserFile, UploadRawFile } from 'element-plus'
import { identifyStructFormat } from '@/api'

interface Props {
  visible: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [file: File, format: string]
  cancel: []
}>()

const uploadRef = ref<UploadInstance>()
const selectedFile = ref<File | null>(null)
const selectedFormat = ref<string>('auto')
const previewText = ref<string>('')
const isLoading = ref(false)

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

const detectedFormat = computed(() => {
  if (!selectedFile.value) return ''
  if (selectedFormat.value !== 'auto') return selectedFormat.value
  // Format will be detected from content
  return ''
})

const formatTagType = computed(() => {
  const format = selectedFormat.value
  if (format === 'ket') return 'success'
  if (format === 'mol' || format === 'mol-v3000') return 'primary'
  if (format === 'smiles' || format === 'extended-smiles') return 'warning'
  if (format === 'fasta' || format.includes('sequence')) return 'info'
  return ''
})

watch(
  () => props.visible,
  (value) => {
    if (!value) {
      // Reset on close
      selectedFile.value = null
      selectedFormat.value = 'auto'
      previewText.value = ''
      uploadRef.value?.clearFiles()
    }
  }
)

function handleFileChange(file: UploadUserFile) {
  const rawFile = file.raw as UploadRawFile
  if (!rawFile) return

  selectedFile.value = rawFile
  readFileContent(rawFile)
}

function handleFileRemove() {
  selectedFile.value = null
  previewText.value = ''
}

async function readFileContent(file: File) {
  try {
    const text = await file.text()
    previewText.value = text.substring(0, 500) // Show first 500 chars

    // Auto-detect format
    if (selectedFormat.value === 'auto') {
      const detected = identifyStructFormat(text)
      if (detected) {
        selectedFormat.value = detected
      }
    }
  } catch (error) {
    console.error('Failed to read file:', error)
    previewText.value = '无法读取文件内容'
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

function handleCancel() {
  emit('cancel')
  emit('update:visible', false)
}

async function handleConfirm() {
  if (!selectedFile.value) return

  isLoading.value = true
  try {
    const format = selectedFormat.value === 'auto' ? 'auto' : selectedFormat.value
    emit('confirm', selectedFile.value, format)
    emit('update:visible', false)
  } catch (error) {
    console.error('Failed to open file:', error)
  } finally {
    isLoading.value = false
  }
}

function handleClose() {
  emit('update:visible', false)
}
</script>

<style scoped>
.open-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.file-upload-area {
  width: 100%;
}

.file-upload-area :deep(.el-upload-dragger) {
  padding: 40px 20px;
  cursor: pointer;
}

.file-preview {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.file-name {
  flex: 1;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.format-info {
  display: flex;
  gap: 8px;
}

.preview-text {
  margin-top: 8px;
}

.format-selection {
  padding: 8px 0;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .file-preview {
    background: var(--el-fill-color);
  }
}
</style>
