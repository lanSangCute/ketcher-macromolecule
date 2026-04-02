import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import TopToolbar from '@/components/Toolbars/TopToolbar.vue'

describe('TopToolbar', () => {
  let pinia: ReturnType<typeof createPinia>

  beforeEach(() => {
    setActivePinia(createPinia())
    pinia = createPinia()
  })

  it('should render toolbar', () => {
    const wrapper = mount(TopToolbar, {
      global: {
        plugins: [pinia],
        stubs: {
          'el-button': true,
          'el-button-group': true,
          'el-divider': true,
          'el-dropdown': true,
          'el-dropdown-menu': true,
          'el-dropdown-item': true,
          '@element-plus/icons-vue': true,
        },
      },
    })

    expect(wrapper.exists()).toBe(true)
  })

  it('should have file operations buttons', () => {
    const wrapper = mount(TopToolbar, {
      global: {
        plugins: [pinia],
        stubs: {
          'el-button': true,
          'el-button-group': true,
          'el-divider': true,
          'el-dropdown': true,
          'el-dropdown-menu': true,
          'el-dropdown-item': true,
          '@element-plus/icons-vue': true,
        },
      },
    })

    // Check that toolbar renders
    expect(wrapper.html()).toContain('el-button')
  })
})
