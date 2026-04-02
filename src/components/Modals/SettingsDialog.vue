<template>
  <el-dialog
    v-model="dialogVisible"
    title="设置"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="settings-dialog">
      <el-form
        ref="formRef"
        :model="settings"
        label-width="120px"
        label-position="left"
      >
        <el-divider content-position="left">
          <el-icon><Monitor /></el-icon>
          外观设置
        </el-divider>

        <el-form-item label="主题模式">
          <el-radio-group v-model="settings.theme">
            <el-radio-button label="light">
              <el-icon><Sunny /></el-icon>
              亮色
            </el-radio-button>
            <el-radio-button label="dark">
              <el-icon><Moon /></el-icon>
              暗色
            </el-radio-button>
            <el-radio-button label="auto">
              <el-icon><MagicStick /></el-icon>
              自动
            </el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="缩放步长">
          <el-slider
            v-model="settings.zoomStep"
            :min="0.1"
            :max="0.5"
            :step="0.05"
            :marks="{ 0.1: '0.1', 0.25: '0.25', 0.5: '0.5' }"
            show-input
            style="width: 100%"
          />
          <div class="form-tip">
            每次缩放操作的增量 (当前：{{ settings.zoomStep.toFixed(2) }})
          </div>
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><Grid /></el-icon>
          画布设置
        </el-divider>

        <el-form-item label="显示网格">
          <el-switch
            v-model="settings.showGrid"
            active-text="开"
            inactive-text="关"
          />
        </el-form-item>

        <el-form-item label="网格间距">
          <el-input-number
            v-model="settings.gridSpacing"
            :min="10"
            :max="100"
            :step="5"
            :disabled="!settings.showGrid"
          />
          <span class="form-tip">像素</span>
        </el-form-item>

        <el-form-item label="显示标尺">
          <el-switch
            v-model="settings.showRuler"
            active-text="开"
            inactive-text="关"
          />
        </el-form-item>

        <el-form-item label="标尺单位">
          <el-radio-group v-model="settings.rulerUnit">
            <el-radio label="px">像素</el-radio>
            <el-radio label="nm">纳米</el-radio>
            <el-radio label="angstrom">埃</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><Document /></el-icon>
          文件设置
        </el-divider>

        <el-form-item label="自动保存">
          <el-switch
            v-model="settings.autoSave"
            active-text="开"
            inactive-text="关"
          />
        </el-form-item>

        <el-form-item
          v-if="settings.autoSave"
          label="保存间隔"
        >
          <el-input-number
            v-model="settings.autoSaveInterval"
            :min="1"
            :max="60"
            :step="1"
          />
          <span class="form-tip">分钟</span>
        </el-form-item>

        <el-form-item label="默认导出格式">
          <el-select v-model="settings.defaultExportFormat" style="width: 100%">
            <el-option label="KET" value="ket" />
            <el-option label="Molfile" value="mol" />
            <el-option label="SMILES" value="smiles" />
            <el-option label="FASTA" value="fasta" />
            <el-option label="HELM" value="helm" />
          </el-select>
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><Operation /></el-icon>
          操作设置
        </el-divider>

        <el-form-item label="撤销历史">
          <el-input-number
            v-model="settings.undoStackSize"
            :min="10"
            :max="100"
            :step="10"
          />
          <span class="form-tip">步</span>
        </el-form-item>

        <el-form-item label="选择模式">
          <el-radio-group v-model="settings.defaultSelectionMode">
            <el-radio label="rectangle">矩形选择</el-radio>
            <el-radio label="lasso">套索选择</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="resetToDefaults">
          <el-icon><RefreshLeft /></el-icon>
          重置默认
        </el-button>
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">
          <el-icon><Check /></el-icon>
          保存设置
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import {
  Monitor,
  Sunny,
  Moon,
  MagicStick,
  Grid,
  Document,
  Operation,
  RefreshLeft,
  Check,
} from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'

interface Props {
  visible: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [settings: Settings]
  cancel: []
}>()

interface Settings {
  theme: 'light' | 'dark' | 'auto'
  zoomStep: number
  showGrid: boolean
  gridSpacing: number
  showRuler: boolean
  rulerUnit: 'px' | 'nm' | 'angstrom'
  autoSave: boolean
  autoSaveInterval: number
  defaultExportFormat: string
  undoStackSize: number
  defaultSelectionMode: 'rectangle' | 'lasso'
}

const formRef = ref<FormInstance>()

const defaultSettings: Settings = {
  theme: 'light',
  zoomStep: 0.2,
  showGrid: false,
  gridSpacing: 20,
  showRuler: true,
  rulerUnit: 'px',
  autoSave: false,
  autoSaveInterval: 5,
  defaultExportFormat: 'ket',
  undoStackSize: 50,
  defaultSelectionMode: 'rectangle',
}

const settings = reactive<Settings>({ ...defaultSettings })

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

watch(
  () => props.visible,
  (value) => {
    if (value) {
      // Load saved settings when opening
      loadSettings()
    }
  }
)

function loadSettings() {
  const saved = localStorage.getItem('ketcher-settings')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      Object.assign(settings, parsed)
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
  }
}

function saveSettings() {
  localStorage.setItem('ketcher-settings', JSON.stringify(settings))
}

function resetToDefaults() {
  Object.assign(settings, defaultSettings)
}

function handleCancel() {
  emit('cancel')
  emit('update:visible', false)
}

function handleConfirm() {
  saveSettings()
  emit('confirm', { ...settings })
  emit('update:visible', false)
}

function handleClose() {
  emit('update:visible', false)
}
</script>

<style scoped>
.settings-dialog {
  max-height: 60vh;
  overflow-y: auto;
  padding: 8px 0;
}

.form-tip {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-left: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
}

/* Custom scrollbar */
.settings-dialog::-webkit-scrollbar {
  width: 6px;
}

.settings-dialog::-webkit-scrollbar-track {
  background: var(--el-fill-color-light);
  border-radius: 3px;
}

.settings-dialog::-webkit-scrollbar-thumb {
  background: var(--el-fill-color);
  border-radius: 3px;
}

.settings-dialog::-webkit-scrollbar-thumb:hover {
  background: var(--el-fill-color-dark);
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .settings-dialog {
    color: var(--el-text-color-primary);
  }
}
</style>
