<template>
  <el-dialog
    v-model="dialogVisible"
    title="保存文件"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="save-dialog">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        label-position="left"
      >
        <el-form-item label="文件名" prop="filename">
          <el-input
            v-model="formData.filename"
            placeholder="请输入文件名"
            prefix-icon="Document"
            clearable
          />
        </el-form-item>

        <el-form-item label="文件格式" prop="format">
          <el-select v-model="formData.format" placeholder="选择格式" style="width: 100%">
            <el-option-group label="大分子格式">
              <el-option label="KET (Ketcher 原生)" value="ket" />
              <el-option label="HELM (大分子)" value="helm" />
              <el-option label="FASTA (序列)" value="fasta" />
              <el-option label="Sequence (1-letter)" value="sequence-1" />
              <el-option label="Sequence (3-letter)" value="sequence-3" />
              <el-option label="IDT 合成" value="idt" />
            </el-option-group>
            <el-option-group label="小分子格式">
              <el-option label="Molfile V2000" value="mol" />
              <el-option label="Molfile V3000" value="mol-v3000" />
              <el-option label="SMILES" value="smiles" />
              <el-option label="Extended SMILES" value="extended-smiles" />
              <el-option label="InChI" value="inchi" />
              <el-option label="InChIKey" value="inchi-key" />
            </el-option-group>
            <el-option-group label="其他格式">
              <el-option label="CML" value="cml" />
              <el-option label="CDXML" value="cdxml" />
              <el-option label="SVG 图片" value="svg" />
              <el-option label="PNG 图片" value="png" />
            </el-option-group>
          </el-select>
        </el-form-item>

        <el-form-item label="包含选项">
          <el-checkbox-group v-model="formData.options">
            <el-checkbox label="explicitHydrogens">
              显式氢原子
            </el-checkbox>
            <el-checkbox label="includeMetadata">
              包含元数据
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="预览">
          <div class="preview-container">
            <el-input
              v-model="previewContent"
              type="textarea"
              :rows="8"
              readonly
              placeholder="点击生成预览"
            />
            <el-button
              size="small"
              style="margin-top: 8px"
              @click="generatePreview"
            >
              生成预览
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button
          type="primary"
          :loading="isSaving"
          @click="handleConfirm"
        >
          保存
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { useKetcherApi } from '@/composables'

interface Props {
  visible: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [filename: string, format: string, options: any]
  cancel: []
}>()

const formRef = ref<FormInstance>()
const isSaving = ref(false)
const previewContent = ref('')

const formData = reactive({
  filename: 'untitled',
  format: 'ket',
  options: [] as string[],
})

const formRules: FormRules = {
  filename: [
    { required: true, message: '请输入文件名', trigger: 'blur' },
    {
      pattern: /^[^\\/:*?"<>|]+$/,
      message: '文件名不能包含特殊字符',
      trigger: 'blur',
    },
  ],
  format: [
    { required: true, message: '请选择文件格式', trigger: 'change' },
  ],
}

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

// Get Ketcher API
const { getKet, getMolfile, getSmiles, getFasta, getSequence, getIdt } = useKetcherApi()

watch(
  () => props.visible,
  (value) => {
    if (value) {
      // Reset form when opening
      formData.filename = 'untitled'
      formData.format = 'ket'
      formData.options = []
      previewContent.value = ''
      formRef.value?.clearValidate()
    }
  }
)

async function generatePreview() {
  try {
    let content = ''
    const format = formData.format

    switch (format) {
      case 'ket':
        content = await getKet()
        break
      case 'mol':
      case 'mol-v3000':
        content = await getMolfile(format === 'mol-v3000' ? 'v3000' : 'v2000')
        break
      case 'smiles':
        content = await getSmiles(false)
        break
      case 'extended-smiles':
        content = await getSmiles(true)
        break
      case 'fasta':
        content = await getFasta()
        break
      case 'sequence-1':
        content = await getSequence('1-letter')
        break
      case 'sequence-3':
        content = await getSequence('3-letter')
        break
      case 'helm':
        // Helm export not yet implemented
        content = 'HELM 导出功能尚未实现'
        break
      default:
        content = '预览暂不支持此格式'
    }

    // Truncate for preview
    previewContent.value = content.length > 1000
      ? content.substring(0, 1000) + '...'
      : content
  } catch (error) {
    console.error('Failed to generate preview:', error)
    previewContent.value = '生成预览失败：' + (error as Error).message
  }
}

function handleCancel() {
  emit('cancel')
  emit('update:visible', false)
}

async function handleConfirm() {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    isSaving.value = true
    try {
      const options = {
        explicitHydrogens: formData.options.includes('explicitHydrogens'),
        includeMetadata: formData.options.includes('includeMetadata'),
      }

      emit('confirm', formData.filename, formData.format, options)
      emit('update:visible', false)
    } catch (error) {
      console.error('Failed to save file:', error)
    } finally {
      isSaving.value = false
    }
  })
}

function handleClose() {
  emit('update:visible', false)
}
</script>

<style scoped>
.save-dialog {
  padding: 8px 0;
}

.preview-container {
  width: 100%;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .save-dialog {
    color: var(--el-text-color-primary);
  }
}
</style>
