<template>
  <teleport to="body">
    <div
      v-if="visible"
      class="context-menu"
      :style="{ left: position.x + 'px', top: position.y + 'px' }"
      @click.stop
      @keydown.esc="handleEscape"
    >
      <el-menu @select="handleSelect">
        <el-menu-item index="edit">
          <el-icon><Edit /></el-icon>
          <span>编辑</span>
        </el-menu-item>
        <el-menu-item index="copy">
          <el-icon><CopyDocument /></el-icon>
          <span>复制</span>
        </el-menu-item>
        <el-menu-item index="paste" :disabled="!canPaste">
          <el-icon><DocumentCopy /></el-icon>
          <span>粘贴</span>
        </el-menu-item>
        <el-menu-item index="delete">
          <el-icon><Delete /></el-icon>
          <span>删除</span>
        </el-menu-item>
        <el-divider />
        <el-menu-item index="rotate">
          <el-icon><Refresh /></el-icon>
          <span>旋转</span>
        </el-menu-item>
        <el-menu-item index="flip">
          <el-icon><Switch /></el-icon>
          <span>翻转</span>
        </el-menu-item>
        <el-divider />
        <el-menu-item index="connect">
          <el-icon><Connection /></el-icon>
          <span>连接</span>
        </el-menu-item>
        <el-menu-item index="disconnect">
          <el-icon><Remove /></el-icon>
          <span>断开连接</span>
        </el-menu-item>
        <el-divider />
        <el-menu-item index="properties">
          <el-icon><Setting /></el-icon>
          <span>属性</span>
        </el-menu-item>
      </el-menu>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import {
  Edit,
  CopyDocument,
  DocumentCopy,
  Delete,
  Refresh,
  Switch,
  Connection,
  Remove,
  Setting,
} from '@element-plus/icons-vue'
import { BaseMonomer } from '@/types'

interface Props {
  visible?: boolean
  position?: { x: number; y: number }
  selection?: BaseMonomer | null
  clipboardData?: any
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  position: () => ({ x: 0, y: 0 }),
  selection: null,
  clipboardData: null,
})

const emit = defineEmits<{
  close: []
  action: [action: string, selection?: BaseMonomer | null]
}>()

const canPaste = computed(() => props.clipboardData !== null)

function handleSelect(action: string) {
  emit('action', action, props.selection)
  emit('close')
}

function handleEscape() {
  emit('close')
}

function handleClickOutside(event: MouseEvent) {
  if (props.visible) {
    const target = event.target as HTMLElement
    if (!target.closest('.context-menu')) {
      emit('close')
    }
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.visible) {
    emit('close')
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.context-menu {
  position: fixed;
  z-index: 9999;
  background: var(--el-bg-color);
  border-radius: 4px;
  box-shadow: var(--el-box-shadow-light);
  min-width: 150px;
  border: 1px solid var(--el-border-color-light);
}

.el-menu {
  border: none;
  background: transparent;
}

.el-menu-item {
  height: 36px;
  line-height: 36px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.el-menu-item .el-icon {
  font-size: 16px;
}

.el-menu-item:hover {
  background-color: var(--el-fill-color-light);
}

.el-menu-item.is-disabled {
  color: var(--el-text-color-placeholder);
  cursor: not-allowed;
}

.el-divider {
  margin: 4px 0;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .context-menu {
    background: var(--el-bg-color-overlay);
  }
}
</style>