<template>
  <div class="properties-panel">
    <el-card>
      <template #header>
        <span>属性</span>
      </template>
      <el-empty v-if="!hasProperties" description="未选择任何元素" />
      <el-descriptions v-else :column="1" size="small">
        <el-descriptions-item label="类型">
          {{ properties.type || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="名称">
          {{ properties.name || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="分子量">
          {{ properties.molecularWeight || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  properties?: Record<string, any>
}

const props = withDefaults(defineProps<Props>(), {
  properties: () => ({}),
})

const hasProperties = computed(() => {
  return Object.keys(props.properties).length > 0
})
</script>

<style scoped>
.properties-panel {
  height: 100%;
  overflow: auto;
}

.el-card {
  height: 100%;
}
</style>