<template>
  <div class="ketcher-editor-container">
    <iframe
      ref="ketcherFrame"
      :src="ketcherUrl"
      class="ketcher-frame"
      frameborder="0"
      @load="onFrameLoad"
    />
    <div v-if="loading" class="loading-overlay">
      <el-spinner :size="40" />
      <p>加载编辑器中...</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, defineEmits, defineProps } from 'vue'

const props = defineProps({
  // Ketcher 实例 URL（本地或远程）
  url: {
    type: String,
    default: '/ketcher/ketcher.html'
  },
  // 初始分子数据（SMILES 或 Molfile）
  initialMol: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['ready', 'change', 'error'])

const ketcherFrame = ref(null)
const ketcherUrl = ref(props.url)
const loading = ref(true)
const ketcherInstance = ref(null)

// 消息处理器
const handleMessage = (event) => {
  // 验证消息来源
  const allowedOrigins = [
    'https://lifescience.opensource.epam.com',
    window.location.origin
  ]
  
  if (!allowedOrigins.includes(event.origin)) {
    return
  }

  const { type, data } = event.data || {}
  
  switch (type) {
    case 'ketcher-ready':
      ketcherInstance.value = event.source
      loading.value = false
      emit('ready', ketcherInstance.value)
      
      // 如果有初始分子数据，加载它
      if (props.initialMol) {
        loadMolecule(props.initialMol)
      }
      break
      
    case 'ketcher-change':
      emit('change', data)
      break
      
    case 'ketcher-error':
      loading.value = false
      emit('error', data)
      break
  }
}

// 加载分子数据
const loadMolecule = (molData) => {
  if (ketcherFrame.value?.contentWindow) {
    ketcherFrame.value.contentWindow.postMessage({
      type: 'load-molecule',
      data: molData
    }, props.url)
  }
}

// 获取 SMILES
const getSmiles = () => {
  return new Promise((resolve, reject) => {
    if (ketcherFrame.value?.contentWindow) {
      const requestId = `smiles-${Date.now()}`
      const handler = (event) => {
        if (event.data?.requestId === requestId) {
          window.removeEventListener('message', handler)
          resolve(event.data.data)
        }
      }
      window.addEventListener('message', handler)
      
      ketcherFrame.value.contentWindow.postMessage({
        type: 'get-smiles',
        requestId
      }, props.url)
    } else {
      reject(new Error('Ketcher frame not ready'))
    }
  })
}

// 获取 Molfile
const getMolfile = () => {
  return new Promise((resolve, reject) => {
    if (ketcherFrame.value?.contentWindow) {
      const requestId = `molfile-${Date.now()}`
      const handler = (event) => {
        if (event.data?.requestId === requestId) {
          window.removeEventListener('message', handler)
          resolve(event.data.data)
        }
      }
      window.addEventListener('message', handler)
      
      ketcherFrame.value.contentWindow.postMessage({
        type: 'get-molfile',
        requestId
      }, props.url)
    } else {
      reject(new Error('Ketcher frame not ready'))
    }
  })
}

// 获取 SVG
const getSVG = () => {
  return new Promise((resolve, reject) => {
    if (ketcherFrame.value?.contentWindow) {
      const requestId = `svg-${Date.now()}`
      const handler = (event) => {
        if (event.data?.requestId === requestId) {
          window.removeEventListener('message', handler)
          resolve(event.data.data)
        }
      }
      window.addEventListener('message', handler)
      
      ketcherFrame.value.contentWindow.postMessage({
        type: 'get-svg',
        requestId
      }, props.url)
    } else {
      reject(new Error('Ketcher frame not ready'))
    }
  })
}

// 清空画布
const clear = () => {
  if (ketcherFrame.value?.contentWindow) {
    ketcherFrame.value.contentWindow.postMessage({
      type: 'clear'
    }, props.url)
  }
}

// 撤销
const undo = () => {
  if (ketcherFrame.value?.contentWindow) {
    ketcherFrame.value.contentWindow.postMessage({
      type: 'undo'
    }, props.url)
  }
}

// 重做
const redo = () => {
  if (ketcherFrame.value?.contentWindow) {
    ketcherFrame.value.contentWindow.postMessage({
      type: 'redo'
    }, props.url)
  }
}

// iframe 加载完成
const onFrameLoad = () => {
  // 通知 iframe 我们准备好了
  if (ketcherFrame.value?.contentWindow) {
    ketcherFrame.value.contentWindow.postMessage({
      type: 'init'
    }, props.url)
  }
}

onMounted(() => {
  window.addEventListener('message', handleMessage)
})

onBeforeUnmount(() => {
  window.removeEventListener('message', handleMessage)
})

// 暴露方法给父组件
defineExpose({
  getSmiles,
  getMolfile,
  getSVG,
  clear,
  undo,
  redo,
  loadMolecule
})
</script>

<style scoped>
.ketcher-editor-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 600px;
}

.ketcher-frame {
  width: 100%;
  height: 100%;
  border: none;
  border-radius: 8px;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  z-index: 10;
}

.loading-overlay p {
  color: #666;
  font-size: 14px;
}
</style>
