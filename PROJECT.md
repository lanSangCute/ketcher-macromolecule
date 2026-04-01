# Vue3 大分子编辑器开发文档

## 项目概述

基于 Vue3 重写 Ketcher 大分子编辑器，复用 ketcher-core 和 ketcher-standalone 核心逻辑，实现完整的化学结构编辑功能。

**目标**: 完整实现大分子编辑器的所有功能，包括 Flex、Snake、Sequence 三种布局模式，支持大分子和小分子两种编辑模式。

**技术栈**: Vue 3.5 + TypeScript + Pinia + Element Plus + D3.js

---

## 一、原框架分析（React 版本）

### 1.1 包结构

```
ketcher/
├── packages/
│   ├── ketcher-core/           # 核心库（框架无关，可直接复用）
│   ├── ketcher-standalone/     # WASM 封装（可直接复用）
│   ├── ketcher-react/          # React UI 组件（需重写）
│   └── ketcher-macromolecules/ # 大分子编辑器（需重写）
├── example/                    # 示例应用
└── ketcher-autotests/          # 自动化测试
```

### 1.2 ketcher-core 核心模块

| 模块路径 | 功能说明 | 复用程度 |
|---------|---------|---------|
| `domain/entities/` | 化学实体：Atom, Bond, Struct, BaseMonomer, PolymerBond 等 | 100% |
| `domain/serializers/` | 序列化器：KetSerializer, Molfile, SMILES 等 | 100% |
| `domain/services/` | 领域服务：StructService 接口 | 100% |
| `application/editor/` | CoreEditor, Editor, Tools, Operations | 100% |
| `application/render/` | SVG 渲染器：Raphael, D3 | 100% |
| `application/ketcher.ts` | Ketcher API 主类 | 100% |
| `application/formatters/` | 格式转换工厂 | 100% |

### 1.3 ketcher-standalone 结构

```
src/infrastructure/services/struct/
├── standaloneStructServiceProvider.ts  # 服务提供者入口
├── standaloneStructService.ts          # Indigo WASM 封装
├── indigoWorker.ts                     # Web Worker 实现
└── indigoWorkerImports/                # WASM 加载器
```

### 1.4 ketcher-react 组件结构

```
src/
├── Editor.tsx               # 主编辑器入口
├── MicromoleculesEditor.tsx # 小分子编辑器
├── script/
│   ├── ui/
│   │   ├── views/toolbars/  # 工具栏组件
│   │   │   ├── TopToolbar/
│   │   │   ├── LeftToolbar/
│   │   │   ├── RightToolbar/
│   │   │   └── BottomToolbar/
│   │   ├── views/modal/     # 弹窗组件
│   │   └── component/       # 通用组件
│   ├── state/               # Redux 状态管理
│   ├── action/              # Redux actions
│   └── builders/ketcher/    # Ketcher 构建器
├── contexts/                # React Context
└── hooks/                   # React Hooks
```

### 1.5 ketcher-macromolecules 组件结构

```
src/
├── Editor.tsx               # 大分子编辑器主组件
├── components/
│   ├── Layout/              # 布局组件
│   ├── TopMenuComponent/    # 顶部菜单
│   ├── LeftMenuComponent/   # 左侧工具栏
│   ├── monomerLibrary/      # 单体库面板
│   ├── modal/               # 弹窗
│   ├── contextMenu/         # 右键菜单
│   ├── Ruler/               # 标尺
│   └── ZoomControls/        # 缩放控制
├── state/                   # Redux Toolkit + Saga
│   ├── common/editorSlice.ts
│   ├── library/librarySlice.ts
│   └── rna-builder/rnaBuilderSlice.ts
├── hooks/                   # 自定义 Hooks
└── theming/                 # MUI 主题
```

### 1.6 状态管理模式（Redux）

**editorSlice 核心状态**:
```typescript
interface EditorState {
  ketcherId: string
  isReady: boolean | null
  activeTool: string
  editor: CoreEditor | undefined
  editorLayoutMode: LayoutMode | undefined
  preview: EditorStatePreview
  isContextMenuActive: boolean
  isMacromoleculesPropertiesWindowOpened: boolean
}
```

### 1.7 CoreEditor 核心 API

```typescript
class CoreEditor {
  // 属性
  events: IEditorEvents          // 事件系统
  drawingEntitiesManager: DrawingEntitiesManager
  monomersLibrary: MonomerItem[]
  canvas: SVGSVGElement
  zoomTool: ZoomTool
  mode: BaseMode                 // Flex/Snake/Sequence

  // 方法
  selectTool(name: ToolName): void
  updateMonomersLibrary(data: string | JSON): void
  switchToMacromolecules(): void
  switchToMicromolecules(): void
  destroy(): void
}
```

---

## 二、新 Vue3 架构设计

### 2.1 技术栈对照

| React 原版 | Vue3 替代 | 说明 |
|-----------|----------|------|
| Redux Toolkit | Pinia | 更简洁的状态管理 |
| react-redux | pinia store | 无需 Provider 包装 |
| React Context | Vue provide/inject | 依赖注入 |
| React Hooks | Vue Composables | 组合式函数 |
| JSX | Vue SFC + Template | 单文件组件 |
| @emotion/styled | Scoped CSS + CSS Variables | 样式方案 |
| @mui/material | Element Plus | UI 组件库 |
| react-contexify | 自定义组件 | 右键菜单 |
| lazy/Suspense | defineAsyncComponent | 异步组件 |

### 2.2 目录结构

```
src/
├── types/                     # TypeScript 类型定义
│   └── index.ts
├── stores/                    # Pinia 状态管理
│   ├── index.ts
│   ├── editorStore.ts         # 编辑器状态
│   ├── libraryStore.ts        # 单体库状态
│   ├── toolbarStore.ts        # 工具栏状态
│   └── modalStore.ts          # 弹窗状态
├── composables/               # Vue Composables
│   ├── index.ts
│   ├── useKetcher.ts          # Ketcher 实例管理
│   ├── useEditor.ts           # 编辑器操作
│   ├── useZoom.ts             # 缩放功能
│   ├── useSelection.ts        # 选择功能
│   ├── useHotkeys.ts          # 快捷键
│   └── useDragDrop.ts         # 拖放功能
├── providers/                 # Vue Provide/Inject
│   ├── index.ts
│   └── KetcherProvider.tsx
├── components/
│   ├── Editor/                # 主编辑器
│   │   ├── index.ts
│   │   └── MacromoleculesEditor.vue
│   ├── Layout/                # 布局组件
│   │   ├── index.ts
│   │   └── Layout.vue
│   ├── Canvas/                # SVG 画布
│   │   ├── index.ts
│   │   └── EditorCanvas.vue
│   ├── Toolbars/              # 工具栏
│   │   ├── index.ts
│   │   ├── TopToolbar.vue
│   │   ├── LeftToolbar.vue
│   │   ├── RightToolbar.vue
│   │   └── BottomToolbar.vue
│   ├── Library/               # 单体库
│   │   ├── index.ts
│   │   ├── MonomerLibrary.vue
│   │   ├── MonomerCard.vue
│   │   └── PresetCard.vue
│   ├── Modals/                # 弹窗
│   │   ├── index.ts
│   │   ├── ModalContainer.vue
│   │   ├── OpenDialog.vue
│   │   ├── SaveDialog.vue
│   │   └── SettingsDialog.vue
│   ├── ContextMenu/           # 右键菜单
│   │   ├── index.ts
│   │   ├── SequenceItemContextMenu.vue
│   │   └── SelectedMonomersContextMenu.vue
│   └── shared/                # 共享组件
│       ├── index.ts
│       ├── FloatingTools.vue
│       ├── PropertiesPanel.vue
│       └── ZoomControls.vue
├── api/                       # API 层
│   └── ketcherApi.ts
├── utils/                     # 工具函数
├── App.vue
└── main.ts
```

### 2.3 Pinia Store 设计

#### editorStore
```typescript
// 状态
ketcherId: string
isReady: boolean | null
activeTool: ToolName
editor: CoreEditor | null
editorType: EditorType
editorLayoutMode: LayoutMode
preview: EditorStatePreview
selection: EditorSelection | null
isContextMenuActive: boolean
isHandToolSelected: boolean
zoomLevel: number

// 计算属性
isMacromoleculesMode: boolean
isSequenceMode: boolean
hasSelection: boolean

// 操作
init(), initKetcherId(), setReady()
selectTool(tool), setEditor(editor), destroyEditor()
setLayoutMode(mode), setSelection(selection)
zoomIn(), zoomOut(), setZoomLevel(level)
```

#### libraryStore
```typescript
// 状态
monomers: MonomerItem[]
rnaPresets: RNAPreset[]
favorites: Set<string>
filter: LibraryFilter
isLoading: boolean

// 计算属性
filteredMonomers: MonomerItem[]
groupedMonomers: Record<string, MonomerItem[]>

// 操作
setMonomers(), addMonomers(), clearMonomers()
setFilter(), setSearch(), toggleFavorite()
```

### 2.4 Composables 设计

#### useKetcher
```typescript
// 返回值
ketcher: Ref<any | null>
isLoading: Ref<boolean>
error: Ref<Error | null>
isInitialized: ComputedRef<boolean>

// 方法
initialize(): Promise<Ketcher>
destroy(): void
reset(): void
```

#### useEditor
```typescript
// 计算属性
editor, isReady, activeTool
zoomLevel, selection, layoutMode

// 工具操作
selectTool(tool), selectSelectTool()
selectHandTool(), selectBondTool()

// 缩放操作
zoomIn(), zoomOut(), setZoom(level), resetZoom()

// 布局模式
setLayoutMode(mode), setFlexMode()
setSnakeMode(), setSequenceMode()

// 历史操作
undo(), redo()

// 编辑器切换
switchToMacromolecules(), switchToMicromolecules()
```

---

## 三、开发计划

### Phase 1: 项目设置和核心集成 ✅ 已完成

**目标**: 建立项目基础架构，集成状态管理和核心 composables

**任务清单**:
- [x] 更新 package.json 依赖
- [x] 创建项目目录结构
- [x] 配置 TypeScript
- [x] 实现 editorStore (Pinia)
- [x] 实现 libraryStore (Pinia)
- [x] 实现 toolbarStore (Pinia)
- [x] 实现 modalStore (Pinia)
- [x] 实现 useKetcher composable
- [x] 实现 useEditor composable
- [x] 实现 KetcherProvider
- [x] 配置 main.ts 集成 Pinia

**产出文件**:
```
src/types/index.ts
src/stores/*.ts
src/composables/*.ts
src/providers/*.tsx
```

---

### Phase 2: 核心编辑器组件 ✅ 已完成

**目标**: 实现主编辑器框架和布局组件

**任务清单**:
- [x] 实现 MacromoleculesEditor.vue
- [x] 实现 Layout.vue
- [x] 实现 EditorCanvas.vue (基础 SVG 画布)
- [x] 实现 TopToolbar.vue
- [x] 实现 LeftToolbar.vue
- [x] 集成 Element Plus 组件

**产出文件**:
```
src/components/Editor/MacromoleculesEditor.vue
src/components/Layout/Layout.vue
src/components/Canvas/EditorCanvas.vue
src/components/Toolbars/TopToolbar.vue
src/components/Toolbars/LeftToolbar.vue
```

---

### Phase 3: 工具栏组件 ✅ 已完成

**目标**: 完善工具栏功能和交互

**任务清单**:
- [x] TopToolbar 完整功能
  - [x] 文件操作按钮
  - [x] 编辑操作按钮
  - [x] 布局模式切换
  - [x] 缩放控制
- [x] LeftToolbar 完整功能
  - [x] 工具选择
  - [x] 激活状态显示
- [x] FloatingTools 浮动工具栏
- [ ] RightToolbar 单体库容器
- [ ] BottomToolbar 属性面板容器

**产出文件**:
```
src/components/Toolbars/*.vue
src/components/shared/FloatingTools.vue
```

---

### Phase 4: 单体库组件 ✅ 已完成

**目标**: 实现单体库展示和交互

**任务清单**:
- [x] MonomerLibrary.vue 主面板
- [x] MonomerCard.vue 单体卡片
- [x] PresetCard.vue RNA 预设卡片
- [x] 搜索过滤功能
- [x] 分类标签页
- [ ] 拖放功能（待集成 ketcher-core）
- [ ] 收藏功能

**产出文件**:
```
src/components/Library/*.vue
```

---

### Phase 5: ketcher-core 集成 ✅ 已完成

**目标**: 集成真正的化学引擎

**任务清单**:
- [x] 配置 ketcher-core 包依赖
- [x] 配置 ketcher-standalone 包依赖
- [x] 实现 CoreEditor 初始化 (useCoreEditor composable)
- [x] 实现 KetcherBuilder 初始化模式 (KetcherProvider.vue)
- [x] 实现事件系统绑定 (subscribeToEvents)
- [x] TypeScript 类型检查通过
- [x] 构建验证通过

**产出文件**:
```
src/composables/useCoreEditor.ts
src/providers/KetcherProvider.vue
```

---

### Phase 6: Canvas 渲染 🔲 待开始

**目标**: 实现完整的 SVG 渲染功能

**任务清单**:
- [ ] SVG Canvas 结构完善
- [ ] 单体渲染器
  - [ ] BaseMonomerRenderer
  - [ ] PeptideRenderer
  - [ ] RNABaseRenderer
  - [ ] SugarRenderer
  - [ ] PhosphateRenderer
- [ ] 键渲染器
  - [ ] PolymerBondRenderer
  - [ ] HydrogenBondRenderer
- [ ] 选择渲染
- [ ] 缩放和平移
- [ ] 标尺组件

**关键文件**:
```
ketcher-core/src/application/render/renderers/
```

---

### Phase 7: 布局模式 🔲 待开始

**目标**: 实现三种布局模式

**任务清单**:
- [ ] Flex Mode（灵活布局）
  - [ ] 自由拖放单体
  - [ ] 自动键连接
- [ ] Snake Mode（蛇形布局）
  - [ ] 垂直链排列
  - [ ] 自动换行
- [ ] Sequence Mode（序列编辑）
  - [ ] 序列输入
  - [ ] 序列显示
  - [ ] RNA Builder 集成

**关键文件**:
```
ketcher-core/src/application/editor/modes/
```

---

### Phase 8: 弹窗和上下文菜单 🔲 待开始

**目标**: 实现所有弹窗和菜单

**任务清单**:
- [ ] ModalContainer 完善
- [ ] OpenDialog（打开文件）
- [ ] SaveDialog（保存文件）
- [ ] SettingsDialog（设置）
- [ ] AboutDialog（关于）
- [ ] SequenceItemContextMenu
- [ ] SelectedMonomersContextMenu

---

### Phase 9: API 层 🔲 待开始

**目标**: 封装完整的 Ketcher API

**任务清单**:
- [ ] 结构导入方法
  - [ ] setMolecule()
  - [ ] addFragment()
  - [ ] setHelm()
- [ ] 结构导出方法
  - [ ] getSmiles(), getExtendedSmiles()
  - [ ] getMolfile(), getRxn()
  - [ ] getKet()
  - [ ] getFasta(), getSequence()
  - [ ] getIdt(), getAxoLabs()
  - [ ] getInchi(), getInChIKey()
- [ ] 编辑操作
  - [ ] layout(), calculate()
  - [ ] recognize() (OCR)
  - [ ] generateImage()

---

### Phase 10: 测试和优化 🔲 待开始

**目标**: 确保质量和性能

**任务清单**:
- [ ] 单元测试
- [ ] 组件测试
- [ ] 集成测试
- [ ] 性能优化
- [ ] 文档完善

---

## 四、任务进度追踪

### 当前状态

| Phase | 名称 | 状态 | 进度 |
|-------|------|------|------|
| Phase 1 | 项目设置和核心集成 | ✅ 已完成 | 100% |
| Phase 2 | 核心编辑器组件 | ✅ 已完成 | 100% |
| Phase 3 | 工具栏组件 | ✅ 已完成 | 90% |
| Phase 4 | 单体库组件 | ✅ 已完成 | 85% |
| Phase 5 | ketcher-core 集成 | ✅ 已完成 | 100% |
| Phase 6 | Canvas 渲染 | 🔲 待开始 | 0% |
| Phase 7 | 布局模式 | 🔲 待开始 | 0% |
| Phase 8 | 弹窗和上下文菜单 | 🔲 待开始 | 10% |
| Phase 9 | API 层 | 🔲 待开始 | 0% |
| Phase 10 | 测试和优化 | 🔲 待开始 | 0% |

### 已创建文件清单

```
✅ src/types/index.ts
✅ src/stores/index.ts
✅ src/stores/editorStore.ts
✅ src/stores/libraryStore.ts
✅ src/stores/toolbarStore.ts
✅ src/stores/modalStore.ts
✅ src/composables/index.ts
✅ src/composables/useKetcher.ts
✅ src/composables/useEditor.ts
✅ src/composables/useCoreEditor.ts
✅ src/providers/index.ts
✅ src/providers/KetcherProvider.vue
✅ src/components/Editor/index.ts
✅ src/components/Editor/MacromoleculesEditor.vue
✅ src/components/Layout/index.ts
✅ src/components/Layout/Layout.vue
✅ src/components/Canvas/index.ts
✅ src/components/Canvas/EditorCanvas.vue
✅ src/components/Toolbars/index.ts
✅ src/components/Toolbars/TopToolbar.vue
✅ src/components/Toolbars/LeftToolbar.vue
✅ src/components/Library/index.ts
✅ src/components/Library/MonomerLibrary.vue
✅ src/components/Library/MonomerCard.vue
✅ src/components/Library/PresetCard.vue
✅ src/components/shared/index.ts
✅ src/components/shared/FloatingTools.vue
✅ src/components/shared/PropertiesPanel.vue
✅ src/components/Modals/index.ts
✅ src/components/Modals/ModalContainer.vue
✅ src/components/ContextMenu/index.ts
✅ src/components/ContextMenu/SequenceItemContextMenu.vue
✅ src/App.vue
✅ src/main.ts
✅ tsconfig.json
✅ tsconfig.node.json
✅ package.json
```

---

## 五、关键参考文件

### Core Editor
- `/Users/lansang/code/ketcher-master/packages/ketcher-core/src/application/editor/Editor.ts`
- `/Users/lansang/code/ketcher-master/packages/ketcher-core/src/application/ketcher.ts`

### State Management
- `/Users/lansang/code/ketcher-master/packages/ketcher-macromolecules/src/state/common/editorSlice.ts`
- `/Users/lansang/code/ketcher-master/packages/ketcher-macromolecules/src/state/store.ts`

### Components
- `/Users/lansang/code/ketcher-master/packages/ketcher-macromolecules/src/Editor.tsx`
- `/Users/lansang/code/ketcher-master/packages/ketcher-macromolecules/src/components/Layout/Layout.tsx`

### Hooks
- `/Users/lansang/code/ketcher-master/packages/ketcher-macromolecules/src/hooks/stateHooks.ts`

### Renderers
- `/Users/lansang/code/ketcher-master/packages/ketcher-core/src/application/render/renderers/`

---

## 六、后续工作优先级

1. **Phase 5 (ketcher-core 集成)** - 最高优先级，是所有渲染功能的基础
2. **Phase 6 (Canvas 渲染)** - 核心功能，实现可视化编辑
3. **Phase 7 (布局模式)** - 完善三种编辑模式
4. **Phase 9 (API 层)** - 导入导出功能
5. **Phase 8 (弹窗菜单)** - 用户体验完善
6. **Phase 10 (测试优化)** - 质量保障

---

*文档创建时间: 2026-04-02*
*最后更新时间: 2026-04-02*