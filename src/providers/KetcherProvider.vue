/**
 * Ketcher Provider - Provides Ketcher instance to child components
 */

<template>
  <div class="ketcher-provider">
    <!-- Loading state -->
    <div v-if="isLoading" class="ketcher-provider-loading">
      <el-icon class="is-loading" :size="40">
        <Loading />
      </el-icon>
      <p>正在初始化编辑器...</p>
    </div>

    <!-- Error state -->
    <el-alert
      v-else-if="error"
      type="error"
      title="编辑器初始化失败"
      :description="error.message"
      show-icon
    />

    <!-- Render children -->
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { ref, provide, onMounted, onUnmounted } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import { KetcherKey } from '@/composables'
import { useEditorStore } from '@/stores'

interface Props {
  structServiceProvider?: any
  staticResourcesUrl?: string
  onInit?: (ketcher: any) => void
  onError?: (error: Error) => void
}

const props = withDefaults(defineProps<Props>(), {
  structServiceProvider: null,
  staticResourcesUrl: '/public',
  onInit: undefined,
  onError: undefined,
})

const ketcher = ref<any | null>(null)
const isLoading = ref(true)
const error = ref<Error | null>(null)

const editorStore = useEditorStore()

// Provide ketcher instance
provide(KetcherKey, ketcher)

async function initializeKetcher() {
  isLoading.value = true
  error.value = null

  try {
    // Dynamic import of ketcher-core
    const { KetcherBuilder } = await import('ketcher-core')
    const { StandaloneStructServiceProvider } = await import('ketcher-standalone')

    // Create struct service provider
    const provider = props.structServiceProvider || new StandaloneStructServiceProvider()

    // Create Ketcher instance using builder pattern
    const ketcherInstance = new KetcherBuilder()
      .withStructServiceProvider(provider)
      .build()

    ketcher.value = ketcherInstance
    editorStore.setReady(true)
    editorStore.initKetcherId(ketcherInstance.id)

    props.onInit?.(ketcherInstance)
  } catch (err) {
    const errorObj = err instanceof Error ? err : new Error(String(err))
    error.value = errorObj
    props.onError?.(errorObj)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  initializeKetcher()
})

onUnmounted(() => {
  ketcher.value = null
  editorStore.destroyEditor()
})
</script>

<style scoped>
.ketcher-provider {
  width: 100%;
  height: 100%;
}

.ketcher-provider-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  height: 100%;
  min-height: 200px;
}
</style>