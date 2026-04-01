<template>
  <div class="left-toolbar">
    <el-tooltip
      v-for="tool in tools"
      :key="tool.id"
      :content="tool.tooltip"
      placement="right"
    >
      <el-button
        :type="activeTool === tool.id ? 'primary' : 'default'"
        circle
        @click="$emit('select-tool', tool.id)"
      >
        <el-icon>
          <component :is="tool.icon" />
        </el-icon>
      </el-button>
    </el-tooltip>
  </div>
</template>

<script setup lang="ts">
import { ToolName } from '@/types'

interface Props {
  activeTool?: ToolName
}

withDefaults(defineProps<Props>(), {
  activeTool: ToolName.selectRectangle,
})

defineEmits<{
  'select-tool': [tool: ToolName]
}>()

const tools = [
  { id: ToolName.selectRectangle, icon: 'Pointer', tooltip: '选择工具 (V)' },
  { id: ToolName.selectLasso, icon: 'Select', tooltip: '套索选择 (L)' },
  { id: ToolName.hand, icon: 'Rank', tooltip: '手型工具 (H)' },
  { id: ToolName.bondSingle, icon: 'Connection', tooltip: '键工具 (B)' },
  { id: ToolName.erase, icon: 'Delete', tooltip: '橡皮擦 (E)' },
]
</script>

<style scoped>
.left-toolbar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 8px;
}

.el-button.is-circle {
  width: 36px;
  height: 36px;
}
</style>