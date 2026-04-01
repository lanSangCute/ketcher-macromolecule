<template>
  <teleport to="body">
    <div
      v-if="visible"
      class="context-menu"
      :style="{ left: position.x + 'px', top: position.y + 'px' }"
      @click.stop
    >
      <el-menu @select="handleSelect">
        <el-menu-item v-for="item in menuItems" :key="item.action" :index="item.action">
          <el-icon v-if="item.icon">
            <component :is="item.icon" />
          </el-icon>
          <span>{{ item.label }}</span>
        </el-menu-item>
      </el-menu>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface Props {
  visible?: boolean
  position?: { x: number; y: number }
  selection?: any
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  position: () => ({ x: 0, y: 0 }),
  selection: null,
})

const emit = defineEmits<{
  close: []
  action: [action: string]
}>()

const menuItems = ref([
  { action: 'edit', label: '编辑', icon: 'Edit' },
  { action: 'copy', label: '复制', icon: 'CopyDocument' },
  { action: 'delete', label: '删除', icon: 'Delete' },
  { action: 'connect', label: '连接', icon: 'Connection' },
])

function handleSelect(action: string) {
  emit('action', action)
  emit('close')
}

function handleClickOutside(_event: MouseEvent) {
  if (props.visible) {
    emit('close')
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.context-menu {
  position: fixed;
  z-index: 9999;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
  min-width: 120px;
}

.el-menu {
  border: none;
}

.el-menu-item {
  height: 40px;
  line-height: 40px;
}
</style>