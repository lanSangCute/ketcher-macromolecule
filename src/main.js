// Node.js polyfills for ketcher-core (must be imported first)
import process from 'process'
import assert from 'assert'
import { Buffer } from 'buffer'

// Make them available globally
if (typeof window !== 'undefined') {
  window.process = process
  window.global = window
  window.assert = assert
  window.Buffer = Buffer
}

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'

const app = createApp(App)
const pinia = createPinia()

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(pinia)
app.use(ElementPlus)
app.mount('#app')
