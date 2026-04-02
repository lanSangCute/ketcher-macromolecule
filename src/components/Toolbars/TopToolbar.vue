<template>
  <div class="top-toolbar">
    <div class="toolbar-left">
      <!-- File operations -->
      <el-button-group>
        <el-tooltip content="新建 (Ctrl+N)" placement="bottom">
          <el-button size="small" @click="$emit('new')">
            <el-icon><Document /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="打开 (Ctrl+O)" placement="bottom">
          <el-button size="small" @click="$emit('open')">
            <el-icon><FolderOpened /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="保存 (Ctrl+S)" placement="bottom">
          <el-button size="small" @click="$emit('save')">
            <el-icon><Download /></el-icon>
          </el-button>
        </el-tooltip>
      </el-button-group>

      <el-divider direction="vertical" />

      <!-- Edit operations -->
      <el-button-group>
        <el-tooltip content="撤销 (Ctrl+Z)" placement="bottom">
          <el-button size="small" @click="$emit('undo')">
            <el-icon><RefreshLeft /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="重做 (Ctrl+Y)" placement="bottom">
          <el-button size="small" @click="$emit('redo')">
            <el-icon><RefreshRight /></el-icon>
          </el-button>
        </el-tooltip>
      </el-button-group>

      <el-divider direction="vertical" />

      <!-- Clipboard operations -->
      <el-button-group>
        <el-tooltip content="复制 (Ctrl+C)" placement="bottom">
          <el-button size="small" @click="$emit('copy')">
            <el-icon><CopyDocument /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="粘贴 (Ctrl+V)" placement="bottom">
          <el-button size="small" @click="$emit('paste')">
            <el-icon><DocumentCopy /></el-icon>
          </el-button>
        </el-tooltip>
      </el-button-group>
    </div>

    <div class="toolbar-center">
      <!-- Layout mode switcher -->
      <el-radio-group v-model="currentLayoutMode" size="small" @change="handleLayoutModeChange">
        <el-radio-button value="flex">Flex 模式</el-radio-button>
        <el-radio-button value="snake">Snake 模式</el-radio-button>
        <el-radio-button value="sequence">序列模式</el-radio-button>
      </el-radio-group>
    </div>

    <div class="toolbar-right">
      <!-- Zoom controls -->
      <el-button-group>
        <el-tooltip content="缩小 (Ctrl+-)" placement="bottom">
          <el-button size="small" @click="$emit('zoom-out')">
            <el-icon><ZoomOut /></el-icon>
          </el-button>
        </el-tooltip>
        <el-button size="small" disabled>
          {{ Math.round(zoomLevel * 100) }}%
        </el-button>
        <el-tooltip content="放大 (Ctrl++)" placement="bottom">
          <el-button size="small" @click="$emit('zoom-in')">
            <el-icon><ZoomIn /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="适应窗口" placement="bottom">
          <el-button size="small" @click="$emit('zoom-fit')">
            <el-icon><FullScreen /></el-icon>
          </el-button>
        </el-tooltip>
      </el-button-group>

      <el-divider direction="vertical" />

      <!-- Settings -->
      <el-tooltip content="设置" placement="bottom">
        <el-button size="small" @click="$emit('settings')">
          <el-icon><Setting /></el-icon>
        </el-button>
      </el-tooltip>

      <!-- Help -->
      <el-tooltip content="帮助" placement="bottom">
        <el-button size="small" @click="$emit('help')">
          <el-icon><QuestionFilled /></el-icon>
        </el-button>
      </el-tooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useEditorStore } from '@/stores'
import { LayoutModeType, type LayoutMode } from '@/types'

defineEmits<{
  new: []
  open: []
  save: []
  undo: []
  redo: []
  copy: []
  paste: []
  'zoom-in': []
  'zoom-out': []
  'zoom-fit': []
  settings: []
  help: []
  'layout-mode-change': [mode: LayoutMode]
}>()

const editorStore = useEditorStore()

const zoomLevel = computed(() => editorStore.zoomLevel)

const currentLayoutMode = ref<string>('flex')

function handleLayoutModeChange(mode: string) {
  const modeMap: Record<string, LayoutMode> = {
    flex: LayoutModeType.Flex,
    snake: LayoutModeType.Snake,
    sequence: LayoutModeType.Sequence,
  }
  const selectedMode = modeMap[mode]
  editorStore.setLayoutMode(selectedMode)
  // Emit event to parent component to update editor
  emit('layout-mode-change', selectedMode)
}
</script>

<style scoped>
.top-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 12px;
  background: white;
}

.toolbar-left,
.toolbar-center,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.el-divider--vertical {
  height: 20px;
  margin: 0 4px;
}
</style>