<template>
  <teleport to="body">
    <div
      v-if="visible"
      ref="menuRef"
      class="context-menu"
      :style="{ left: position.x + 'px', top: position.y + 'px' }"
      @click.stop
      @contextmenu.prevent
    >
      <el-menu
        :default-active="''"
        class="context-menu-list"
        @select="handleSelect"
      >
        <!-- Edit Actions -->
        <el-sub-menu index="edit">
          <template #title>
            <el-icon><Edit /></el-icon>
            <span>编辑</span>
          </template>
          <el-menu-item index="edit-monomer">
            <el-icon><EditPen /></el-icon>
            <span>编辑单体</span>
          </el-menu-item>
          <el-menu-item index="edit-properties">
            <el-icon><Setting /></el-icon>
            <span>属性编辑</span>
          </el-menu-item>
        </el-sub-menu>

        <el-divider style="margin: 4px 0" />

        <!-- Clipboard Actions -->
        <el-menu-item index="copy">
          <el-icon><CopyDocument /></el-icon>
          <span>复制</span>
        </el-menu-item>
        <el-menu-item index="cut">
          <el-icon><Scissor /></el-icon>
          <span>剪切</span>
        </el-menu-item>
        <el-menu-item index="paste" :disabled="!canPaste">
          <el-icon><DocumentCopy /></el-icon>
          <span>粘贴</span>
        </el-menu-item>

        <el-divider style="margin: 4px 0" />

        <!-- Transform Actions -->
        <el-sub-menu index="transform">
          <template #title>
            <el-icon><Refresh /></el-icon>
            <span>变换</span>
          </template>
          <el-menu-item index="rotate-90-cw">
            <el-icon><RefreshRight /></el-icon>
            <span>顺时针旋转 90°</span>
          </el-menu-item>
          <el-menu-item index="rotate-90-ccw">
            <el-icon><RefreshLeft /></el-icon>
            <span>逆时针旋转 90°</span>
          </el-menu-item>
          <el-menu-item index="rotate-180">
            <el-icon><Refresh /></el-icon>
            <span>旋转 180°</span>
          </el-menu-item>
          <el-menu-item index="flip-horizontal">
            <el-icon><Switch /></el-icon>
            <span>水平翻转</span>
          </el-menu-item>
          <el-menu-item index="flip-vertical">
            <el-icon><SwitchButton /></el-icon>
            <span>垂直翻转</span>
          </el-menu-item>
        </el-sub-menu>

        <el-divider style="margin: 4px 0" />

        <!-- Selection Actions -->
        <el-menu-item index="select-all-similar">
          <el-icon><Checked /></el-icon>
          <span>选择相似单体</span>
        </el-menu-item>
        <el-menu-item index="invert-selection">
          <el-icon><Switch /></el-icon>
          <span>反选</span>
        </el-menu-item>

        <el-divider style="margin: 4px 0" />

        <!-- Delete Action -->
        <el-menu-item index="delete" class="danger-item">
          <el-icon><Delete /></el-icon>
          <span>删除</span>
        </el-menu-item>
      </el-menu>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import {
  Edit,
  EditPen,
  Setting,
  CopyDocument,
  DocumentCopy,
  Scissor,
  Refresh,
  RefreshRight,
  RefreshLeft,
  Switch,
  SwitchButton,
  Checked,
  Delete,
} from '@element-plus/icons-vue'

interface MonomerSelection {
  monomerIds: string[]
  monomerClass?: string
  count: number
}

interface Props {
  visible?: boolean
  position?: { x: number; y: number }
  selection?: MonomerSelection | null
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  position: () => ({ x: 0, y: 0 }),
  selection: null,
})

const emit = defineEmits<{
  close: []
  action: [action: string, data?: any]
}>()

const menuRef = ref<HTMLElement | null>(null)
const clipboardData = ref<string | null>(null)

const canPaste = computed(() => clipboardData.value !== null)

watch(
  () => props.visible,
  (isVisible) => {
    if (isVisible) {
      // Ensure menu stays within viewport
      nextTick(() => {
        adjustMenuPosition()
      })
    }
  }
)

function handleSelect(action: string) {
  emit('action', action, props.selection)
  emit('close')
}

function handleClickOutside(event: MouseEvent) {
  if (props.visible && menuRef.value && !menuRef.value.contains(event.target as Node)) {
    emit('close')
  }
}

function handleEscapeKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.visible) {
    emit('close')
  }
}

function adjustMenuPosition() {
  if (!menuRef.value) return

  const rect = menuRef.value.getBoundingClientRect()
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight

  let newX = props.position.x
  let newY = props.position.y

  // Adjust if menu goes off right edge
  if (rect.right > viewportWidth) {
    newX = viewportWidth - rect.width - 10
  }

  // Adjust if menu goes off bottom edge
  if (rect.bottom > viewportHeight) {
    newY = viewportHeight - rect.height - 10
  }

  // Adjust if menu goes off left edge
  if (rect.left < 0) {
    newX = 10
  }

  // Adjust if menu goes off top edge
  if (rect.top < 0) {
    newY = 10
  }

  // Update position if changed
  if (newX !== props.position.x || newY !== props.position.y) {
    // Could emit position change event if needed
  }
}

// Check clipboard on mount
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleEscapeKey)

  // Try to read clipboard
  try {
    const clipboardItem = localStorage.getItem('ketcher-clipboard')
    if (clipboardItem) {
      clipboardData.value = clipboardItem
    }
  } catch (error) {
    console.warn('Could not access clipboard:', error)
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleEscapeKey)
})
</script>

<style scoped>
.context-menu {
  position: fixed;
  z-index: 9999;
  min-width: 200px;
  background: var(--el-bg-color);
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.context-menu-list {
  border: none;
  background: transparent;
}

.context-menu-list :deep(.el-menu-item) {
  height: 36px;
  line-height: 36px;
  font-size: 13px;
  padding: 0 16px;
}

.context-menu-list :deep(.el-sub-menu__title) {
  height: 36px;
  line-height: 36px;
  font-size: 13px;
  padding: 0 16px;
}

.context-menu-list :deep(.el-icon) {
  width: 18px;
  height: 18px;
  margin-right: 8px;
}

.context-menu-list :deep(.el-sub-menu .el-menu-item) {
  min-width: 180px;
  background: var(--el-bg-color-overlay);
}

.context-menu-list :deep(.el-divider) {
  margin: 4px 0;
  background-color: var(--el-border-color-light);
}

.danger-item {
  color: var(--el-color-danger) !important;
}

.danger-item:hover {
  background-color: var(--el-color-danger-light-9) !important;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .context-menu {
    background: var(--el-bg-color);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  }

  .context-menu-list :deep(.el-menu-item) {
    color: var(--el-text-color-primary);
  }

  .context-menu-list :deep(.el-sub-menu__title) {
    color: var(--el-text-color-primary);
  }
}
</style>
