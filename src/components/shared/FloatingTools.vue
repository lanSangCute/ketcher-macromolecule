<template>
  <div v-if="visible" class="floating-tools">
    <el-button-group>
      <el-tooltip content="水平翻转" placement="top">
        <el-button size="small" @click="$emit('flip-horizontal')">
          <el-icon><Back /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="垂直翻转" placement="top">
        <el-button size="small" @click="$emit('flip-vertical')">
          <el-icon><Bottom /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="删除" placement="top">
        <el-button size="small" type="danger" @click="$emit('delete')">
          <el-icon><Delete /></el-icon>
        </el-button>
      </el-tooltip>
    </el-button-group>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useEditorStore } from '@/stores'

defineEmits<{
  'flip-horizontal': []
  'flip-vertical': []
  delete: []
}>()

const editorStore = useEditorStore()

const visible = computed(() => editorStore.hasSelection)
</script>

<style scoped>
.floating-tools {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
}
</style>