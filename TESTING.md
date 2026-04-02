# Testing Guide - Ketcher Macromolecule

## 测试框架配置

本项目使用 **Vitest** 作为测试框架，配合 **Vue Test Utils** 进行组件测试。

### 技术栈
- **Vitest**: 快速的 Vite 原生测试框架
- **@vue/test-utils**: Vue 3 组件测试工具
- **jsdom**: 浏览器环境模拟
- **Pinia**: 状态管理测试

## 运行测试

```bash
# 运行所有测试
npm run test

# 运行测试（一次性）
npm run test:run

# 带 UI 界面的测试
npm run test:ui

# 生成测试覆盖率报告
npm run test:coverage
```

## 测试文件结构

```
tests/
├── setup.ts                    # 全局测试配置
├── unit/                       # 单元测试
│   ├── stores/
│   │   ├── editorStore.test.ts
│   │   ├── libraryStore.test.ts
│   │   └── modalStore.test.ts
│   ├── composables/
│   ├── api/
│   │   └── ketcherApi.test.ts
│   ├── modes/
│   │   └── baseMode.test.ts
│   └── components/
│       └── TopToolbar.test.ts
└── integration/                # 集成测试（待完善）
    └── editor.test.ts.skip
```

## 测试覆盖率

### 已测试模块

#### 1. Stores (状态管理) ✅
- **editorStore**: 10 个测试用例
  - 初始化状态
  - 编辑器类型切换
  - 工具选择
  - 缩放控制
  - 布局模式切换
  
- **libraryStore**: 10 个测试用例
  - 单体库管理
  - 搜索和过滤
  - 收藏功能
  - 分组显示

- **modalStore**: 8 个测试用例
  - 弹窗开关
  - 确认/取消回调
  - 错误提示

#### 2. API Layer ✅
- **KetcherApi**: 14 个测试用例
  - 结构导入（setMolecule, addFragment, setHelm）
  - 结构导出（SMILES, Molfile, KET）
  - 格式识别（SMILES, MOLFILE, KET, FASTA, HELM）
  - 编辑操作（layout）

#### 3. Components ✅
- **TopToolbar**: 2 个测试用例
  - 组件渲染
  - 文件操作按钮

#### 4. Modes (跳过) ⏸️
- BaseMode, FlexMode, SnakeMode, SequenceMode
- 跳过原因：依赖 paper.js，在 jsdom 环境中无法运行

## 编写测试

### Store 测试示例

```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useEditorStore } from '@/stores/editorStore'

describe('editorStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default state', () => {
    const store = useEditorStore()
    expect(store.zoomLevel).toBe(1)
  })

  it('should update zoom level', () => {
    const store = useEditorStore()
    store.zoomIn()
    expect(store.zoomLevel).toBeGreaterThan(1)
  })
})
```

### API 测试示例

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ref } from 'vue'
import { KetcherApi } from '@/api/ketcherApi'

describe('KetcherApi', () => {
  let mockKetcher: any
  let ketcherRef: ReturnType<typeof ref>
  let api: KetcherApi

  beforeEach(() => {
    mockKetcher = {
      getSmiles: vi.fn(),
      setMolecule: vi.fn(),
    }
    ketcherRef = ref(mockKetcher)
    api = new KetcherApi(ketcherRef)
  })

  it('should get SMILES', async () => {
    mockKetcher.getSmiles.mockResolvedValue('CCO')
    const result = await api.getSmiles()
    expect(result).toBe('CCO')
  })
})
```

### 组件测试示例

```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import TopToolbar from '@/components/Toolbars/TopToolbar.vue'

describe('TopToolbar', () => {
  let pinia: ReturnType<typeof createPinia>

  beforeEach(() => {
    pinia = createPinia()
  })

  it('should render toolbar', () => {
    const wrapper = mount(TopToolbar, {
      global: {
        plugins: [pinia],
        stubs: {
          'el-button': true,
          'el-icon': true,
        },
      },
    })
    expect(wrapper.exists()).toBe(true)
  })
})
```

## 测试最佳实践

### 1. 测试命名
- 使用描述性的测试名称
- 格式：`should + 预期行为`
- 例如：`should initialize with default state`

### 2. 测试组织
- 相关的测试放在同一个 `describe` 块中
- 使用 `beforeEach` 进行初始化
- 使用 `describe` 嵌套组织相关测试

### 3. Mock 和 Stub
- 使用 `vi.fn()` 创建 mock 函数
- 使用 `mockResolvedValue()` 设置异步返回值
- 组件测试中使用 `stubs` 简化依赖

### 4. 断言
- 使用具体的断言方法（`toBe`, `toEqual`, `toBeDefined`）
- 避免使用 `toBeTruthy` 或 `toBeFalsy`
- 对对象使用 `toEqual` 而非 `toBe`

## 已知限制

### 1. paper.js 依赖
- 模式测试（Modes）需要 paper.js
- paper.js 在 jsdom 环境中无法运行
- 解决方案：暂时跳过这些测试

### 2. Canvas 渲染
- 集成测试需要完整的 Canvas 环境
- 解决方案：使用 `canvas` npm 包或跳过测试

### 3. Web Worker
- ketcher-standalone 使用 Web Worker
- 测试中需要特殊配置
- 当前方案：Mock Ketcher 实例

## 后续工作

### 待添加测试
- [ ] Composables 测试（useKetcher, useEditor）
- [ ] 完整组件测试（所有工具栏、弹窗）
- [ ] 集成测试（编辑器完整流程）
- [ ] E2E 测试（Playwright）

### 性能测试
- [ ] 渲染性能基准测试
- [ ] 内存泄漏检测
- [ ] 首屏加载时间测试

## 覆盖率目标

- **Statements**: > 80%
- **Branches**: > 70%
- **Functions**: > 80%
- **Lines**: > 80%

## 故障排除

### 常见问题

**Q: 测试运行时出现 "Canvas is unable to provide a 2D context"**
A: 这是因为 paper.js 需要 Canvas 支持。安装 canvas 包或跳过相关测试。

**Q: 组件测试中 Pinia store 未定义**
A: 确保在 `global.plugins` 中添加 Pinia 实例。

**Q: 异步测试失败**
A: 使用 `async/await` 并确保返回 Promise。

## 参考资源

- [Vitest 文档](https://vitest.dev/)
- [Vue Test Utils 文档](https://test-utils.vuejs.org/)
- [Testing Pinia](https://pinia.vuejs.org/cookbook/testing.html)
