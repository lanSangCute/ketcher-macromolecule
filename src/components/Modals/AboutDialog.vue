<template>
  <el-dialog
    v-model="dialogVisible"
    title="关于 Ketcher Macromolecules"
    width="500px"
    :close-on-click-modal="false"
    class="about-dialog"
    @close="handleClose"
  >
    <div class="about-content">
      <!-- Logo and Title -->
      <div class="header">
        <div class="logo">
          <el-icon :size="64" color="var(--el-color-primary)">
            <Connection />
          </el-icon>
        </div>
        <h1 class="title">Ketcher Macromolecules</h1>
        <p class="version">Version {{ version }}</p>
      </div>

      <!-- Description -->
      <div class="description">
        <p>
          基于 Vue3 的现代化大分子编辑器，用于编辑和可视化生物大分子结构，
          支持蛋白质、核酸、多糖等复杂分子的编辑和布局。
        </p>
      </div>

      <!-- Technology Stack -->
      <el-divider content-position="left">
        <el-icon><Platform /></el-icon>
        技术栈
      </el-divider>
      <div class="tech-stack">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="前端框架">
            <el-tag size="small" type="success">Vue 3.5</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="编程语言">
            <el-tag size="small" type="info">TypeScript</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="UI 组件库">
            <el-tag size="small" type="warning">Element Plus</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="构建工具">
            <el-tag size="small" type="primary">Vite</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态管理">
            <el-tag size="small">Pinia</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="化学引擎">
            <el-tag size="small" effect="plain">ketcher-core</el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- Features -->
      <el-divider content-position="left">
        <el-icon><Star /></el-icon>
        主要功能
      </el-divider>
      <div class="features">
        <el-tag
          v-for="feature in features"
          :key="feature"
          size="small"
          style="margin: 4px"
        >
          {{ feature }}
        </el-tag>
      </div>

      <!-- Links -->
      <el-divider content-position="left">
        <el-icon><Link /></el-icon>
        相关链接
      </el-divider>
      <div class="links">
        <div class="link-item">
          <el-icon><House /></el-icon>
          <a :href="links.github" target="_blank" rel="noopener noreferrer">
            GitHub 仓库
          </a>
        </div>
        <div class="link-item">
          <el-icon><Document /></el-icon>
          <a :href="links.docs" target="_blank" rel="noopener noreferrer">
            官方文档
          </a>
        </div>
        <div class="link-item">
          <el-icon><ChatDotRound /></el-icon>
          <a :href="links.ketcher" target="_blank" rel="noopener noreferrer">
            Ketcher 官网
          </a>
        </div>
      </div>

      <!-- License -->
      <el-divider content-position="left">
        <el-icon><Tickets /></el-icon>
        许可证
      </el-divider>
      <div class="license">
        <p>
          <el-tag type="info" size="small">Apache-2.0 License</el-tag>
        </p>
        <p class="license-text">
          Copyright © {{ currentYear }} EPAM Systems. All rights reserved.
        </p>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  Connection,
  Platform,
  Star,
  Link,
  House,
  Document,
  ChatDotRound,
  Tickets,
} from '@element-plus/icons-vue'

interface Props {
  visible: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
})

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const version = '1.0.0-beta'
const currentYear = new Date().getFullYear()

const features = [
  '大分子编辑',
  'Flex 布局',
  'Snake 布局',
  '序列编辑',
  'RNA Builder',
  '单体库管理',
  '格式转换',
  '结构渲染',
  '缩放平移',
  '撤销/重做',
]

const links = {
  github: 'https://github.com/epam/ketcher',
  docs: 'https://github.com/epam/ketcher/wiki',
  ketcher: 'https://lifescience.opensource.epam.com/ketcher',
}

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
})

function handleClose() {
  emit('update:visible', false)
}
</script>

<style scoped>
.about-dialog :deep(.el-dialog__header) {
  padding-bottom: 0;
}

.about-content {
  padding: 20px 10px;
}

.header {
  text-align: center;
  margin-bottom: 24px;
}

.logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin: 0 0 8px 0;
}

.version {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin: 0;
}

.description {
  text-align: center;
  margin: 20px 0;
  padding: 0 20px;
}

.description p {
  line-height: 1.8;
  color: var(--el-text-color-regular);
}

.tech-stack {
  margin: 16px 0;
}

.features {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  margin: 16px 0;
}

.links {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 16px 0;
}

.link-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.link-item a {
  color: var(--el-color-primary);
  text-decoration: none;
  transition: opacity 0.2s;
}

.link-item a:hover {
  opacity: 0.8;
  text-decoration: underline;
}

.license {
  text-align: center;
  margin-top: 16px;
}

.license-text {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: center;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .about-content {
    color: var(--el-text-color-primary);
  }

  .title {
    color: var(--el-text-color-primary);
  }
}
</style>
