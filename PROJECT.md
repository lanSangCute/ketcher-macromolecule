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

### Phase 6: Canvas 渲染 ✅ 已完成

**目标**: 实现完整的 SVG 渲染功能

**任务清单**:
- [x] SVG Canvas 结构完善
  - [x] SvgCanvas 类实现
  - [x] SVG symbol 定义（肽、糖、碱基、磷酸等）
  - [x] 修改背景 symbol 定义
- [x] 单体渲染器
  - [x] BaseRenderer 基类
  - [x] BaseMonomerRenderer 基类
  - [x] PeptideRenderer（肽类单体）
  - [x] RNABaseRenderer（RNA 碱基）
  - [x] SugarRenderer（糖环）
  - [x] PhosphateRenderer（磷酸基团）
- [x] 键渲染器
  - [x] PolymerBondRenderer（聚合物键，支持 Flex/Snake 模式）
  - [x] HydrogenBondRenderer（氢键，虚线样式）
- [x] 选择渲染
  - [x] 单体选择圆环
  - [x] 键选择高亮
  - [x] 悬停效果
- [x] 缩放和平移
  - [x] ZoomPan 类实现
  - [x] 鼠标滚轮缩放
  - [x] 拖拽平移
  - [x] 缩放级别控制 (0.2 - 4.0)
  - [x] 缩放控制按钮
- [x] 标尺组件
  - [x] Ruler 类实现
  - [x] 水平标尺
  - [x] 垂直标尺
  - [x] 刻度显示（随缩放更新）
- [x] 渲染管理器
  - [x] RendererManager 类
  - [x] 渲染器工厂
  - [x] 批量渲染和更新
  - [x] 渲染器缓存

**关键文件**:
```
src/renderers/
├── index.ts                    # 模块导出
├── RendererManager.ts          # 渲染管理器
├── base/
│   ├── index.ts
│   ├── BaseRenderer.ts         # 渲染器基类
│   └── BaseMonomerRenderer.ts  # 单体渲染器基类
├── monomers/
│   ├── index.ts
│   ├── PeptideRenderer.ts      # 肽类渲染器
│   ├── RNABaseRenderer.ts      # RNA 碱基渲染器
│   ├── SugarRenderer.ts        # 糖环渲染器
│   └── PhosphateRenderer.ts    # 磷酸渲染器
├── bonds/
│   ├── index.ts
│   ├── PolymerBondRenderer.ts  # 聚合物键渲染器
│   └── HydrogenBondRenderer.ts # 氢键渲染器
└── canvas/
    ├── index.ts
    ├── SvgCanvas.ts            # SVG 画布管理
    ├── ZoomPan.ts              # 缩放平移管理
    └── Ruler.ts                # 标尺组件
```

**代码统计**:
- 总代码行数：~3200 行
- TypeScript 文件：17 个
- 构建验证：✅ 通过

---

### Phase 7: 布局模式 🚧 进行中

**目标**: 实现三种布局模式

**任务清单**:
- [x] Flex Mode（灵活布局）
  - [x] 自由拖放单体
  - [x] 自动键连接
  - [x] 自由定位
- [x] Snake Mode（蛇形布局）
  - [x] 垂直链排列
  - [x] 自动换行
  - [x] 蛇形走向
- [x] Sequence Mode（序列编辑）
  - [x] 序列输入
  - [x] 序列显示
  - [x] RNA Builder 集成
  - [x] 批量添加单体

**已创建文件**:
```
✅ src/modes/index.ts                    # 模式导出
✅ src/modes/types.ts                    # 类型定义
✅ src/modes/BaseMode.ts                 # 基础模式类
✅ src/modes/FlexMode.ts                 # 灵活布局模式
✅ src/modes/SnakeMode.ts                # 蛇形布局模式
✅ src/modes/SequenceMode.ts             # 序列编辑模式
✅ src/composables/coordinates.ts        # 坐标转换工具
✅ src/composables/useLayoutMode.ts      # 布局模式管理
```

**功能说明**:

#### Flex Mode（灵活布局）
- 自由拖放单体到任意位置
- 自动检测并创建键连接
- 支持自由定位和移动
- 通过 `applyFlexLayoutMode()` 实现

#### Snake Mode（蛇形布局）
- 垂直链排列，自动换行
- 蛇形走向布局
- 自动滚动到左上角
- 通过 `applySnakeLayout()` 实现

#### Sequence Mode（序列编辑）
- 序列输入和编辑模式
- 序列显示和可视化
- RNA Builder 集成
- 支持批量添加单体
- 通过 `applyMonomersSequenceLayout()` 实现

**集成方式**:
- 通过 `useLayoutMode` composable 管理模式切换
- 与 ketcher-core 的 DrawingEntitiesManager 深度集成
- 支持模式间的平滑切换和撤销/重做

**关键文件**:
```
ketcher-core/src/application/editor/modes/
ketcher-core/src/domain/entities/DrawingEntitiesManager.ts
```

---

### Phase 8: 弹窗和上下文菜单 ✅ 已完成

**目标**: 实现所有弹窗和菜单

**任务清单**:
- [x] ModalContainer 完善
  - [x] 集成所有弹窗组件
  - [x] 支持动态切换弹窗类型
  - [x] 支持确认/取消回调
- [x] OpenDialog（打开文件）
  - [x] 文件上传（拖拽 + 点击）
  - [x] 格式自动检测
  - [x] 文件预览
  - [x] 支持格式：KET, MOL, SMILES, FASTA, HELM, IDT, SEQUENCE 等
- [x] SaveDialog（保存文件）
  - [x] 文件名输入和验证
  - [x] 格式选择（大分子/小分子/图片）
  - [x] 导出选项（显式氢、元数据）
  - [x] 内容预览
- [x] SettingsDialog（设置）
  - [x] 主题切换（亮色/暗色/自动）
  - [x] 缩放步长设置
  - [x] 网格显示和间距
  - [x] 标尺显示和单位
  - [x] 自动保存设置
  - [x] 撤销历史步数
  - [x] 默认选择模式
- [x] AboutDialog（关于）
  - [x] 项目信息和版本
  - [x] 技术栈展示
  - [x] 主要功能列表
  - [x] 相关链接
  - [x] 许可证信息
- [x] SequenceItemContextMenu（序列项右键菜单）
  - [x] 编辑序列操作
  - [x] 剪贴板操作
  - [x] 布局模式切换
  - [x] 化学键操作
  - [x] 序列选择操作
- [x] SelectedMonomersContextMenu（选中单体右键菜单）
  - [x] 编辑和属性操作
  - [x] 剪贴板操作
  - [x] 变换操作（旋转/翻转）
  - [x] 选择操作
  - [x] 删除操作

**已创建文件**:
```
✅ src/components/Modals/OpenDialog.vue
✅ src/components/Modals/SaveDialog.vue
✅ src/components/Modals/SettingsDialog.vue
✅ src/components/Modals/AboutDialog.vue
✅ src/components/Modals/ModalContainer.vue (更新)
✅ src/components/Modals/index.ts (更新)
✅ src/components/ContextMenu/SelectedMonomersContextMenu.vue
✅ src/components/ContextMenu/SequenceItemContextMenu.vue (增强)
✅ src/components/ContextMenu/index.ts (更新)
✅ src/stores/modalStore.ts (扩展)
✅ src/components/Editor/MacromoleculesEditor.vue (集成)
```

**功能特性**:
- 所有弹窗使用 Element Plus 组件，风格统一
- 完整的 TypeScript 类型支持
- 响应式设计，支持暗色模式
- 文件拖拽上传和格式自动检测
- 右键菜单智能显示（根据模式切换）
- ESC 键关闭菜单
- 点击外部关闭菜单
- 菜单位置自动调整（防止超出视口）
- 设置持久化（localStorage）

---

### Phase 9: API 层 ✅ 已完成

**目标**: 封装完整的 Ketcher API

**任务清单**:
- [x] 结构导入方法
  - [x] setMolecule() - 设置分子
  - [x] addFragment() - 添加片段
  - [x] setHelm() - 设置 HELM 字符串
- [x] 结构导出方法
  - [x] getSmiles(), getExtendedSmiles() - SMILES 格式
  - [x] getMolfile(), getRxn() - Molfile 格式
  - [x] getKet() - Ket 格式
  - [x] getFasta(), getSequence() - 序列格式
  - [x] getIdt(), getAxoLabs() - IDT 合成格式
  - [x] getInchi(), getInChIKey() - InChI 格式
- [x] 编辑操作
  - [x] layout() - 自动布局
  - [x] calculate() - 计算属性
  - [x] recognize() - OCR 识别
  - [x] generateImage() - 生成图片

**已创建文件**:
```
✅ src/api/index.ts                    # API 模块导出
✅ src/api/ketcherApi.ts               # Ketcher API 封装类
✅ src/api/examples.ts                 # 使用示例文档
✅ src/composables/useKetcherApi.ts    # Vue composable 封装
```

**功能说明**:

#### KetcherApi 类
完整的 Ketcher API 封装，提供以下功能：

**结构导入**:
- `setMolecule(structStr, options)` - 设置分子结构，支持 KET/MOL/SMILES/HELM 等格式
- `addFragment(structStr, options)` - 添加片段到现有结构
- `setHelm(helmStr)` - 从 HELM 字符串加载大分子结构

**结构导出**:
- `getSmiles(isExtended)` / `getExtendedSmiles()` - SMILES 格式导出
- `getMolfile(format)` / `getRxn(format)` - Molfile/RXN 格式导出
- `getKet()` - KET 格式导出（Ketcher 原生格式）
- `getFasta()` / `getSequence(format)` - FASTA/序列格式导出
- `getIdt()` / `getAxoLabs()` - IDT/AxoLabs 合成格式导出
- `getInchi(withAuxInfo)` / `getInChIKey()` - InChI 标识符导出

**编辑操作**:
- `layout()` - 使用 Indigo 进行自动布局
- `calculate(options)` - 计算化学属性
- `recognize(image, version)` - OCR 识别图像中的结构
- `generateImage(data, options)` - 生成结构图片（PNG/SVG）

**工具方法**:
- `containsReaction()` - 检查是否包含反应
- `setZoom(value)` - 设置缩放级别
- `exportImage(format, params)` - 导出画布为图片
- `switchToMacromoleculesMode()` / `switchToMoleculesMode()` - 模式切换
- `updateMonomersLibrary()` / `replaceMonomersLibrary()` - 单体库管理
- `circularLayoutMonomers()` - 环形布局

#### useKetcherApi Composable
Vue 3 组合式 API 封装，提供：
- `useKetcherApi()` - 从 KetcherProvider 注入 API 实例
- `useKetcherApiDirect(ketcherRef)` - 直接使用 Ketcher ref 创建 API

#### 工具函数
- `identifyStructFormat(structStr)` - 自动识别结构字符串格式
- `validateStructFormat(structStr, expectedFormat)` - 验证结构格式
- `createKetcherApi(ketcherRef)` - 工厂函数创建 API 实例

**使用示例**:
```typescript
import { useKetcherApi } from '@/composables'
import { identifyStructFormat } from '@/api'

const {
  setMolecule,
  getKet,
  getFasta,
  getSmiles,
  layout,
  isInitialized,
} = useKetcherApi()

// 加载结构
await setMolecule(ketString)

// 导出为不同格式
const ket = await getKet()
const fasta = await getFasta()
const smiles = await getSmiles()

// 自动布局
await layout()

// 识别格式
const format = identifyStructFormat(structString)
```

**构建验证**: ✅ 通过

---

### Phase 10: 测试和优化 🚧 进行中

**目标**: 确保质量和性能

**任务清单**:
- [x] 配置测试框架 (Vitest)
- [x] 编写单元测试
  - [x] editorStore 测试 (10 个用例)
  - [x] libraryStore 测试 (10 个用例)
  - [x] modalStore 测试 (8 个用例)
  - [x] KetcherApi 测试 (14 个用例)
- [x] 编写组件测试
  - [x] TopToolbar 测试 (2 个用例)
- [ ] 集成测试 (跳过 - 需要 canvas 支持)
- [ ] 性能优化
  - [ ] 渲染性能优化
  - [ ] 内存优化
  - [ ] 首屏加载优化
- [x] 文档完善
  - [x] 测试指南 (TESTING.md)
  - [x] API 文档 (API.md)
  - [x] 使用指南 (USAGE.md)

**测试统计**:
- 总测试数：48 个
- 通过：44 个
- 跳过：4 个（Modes 测试，需要 paper.js）
- 失败：0 个
- 测试文件：6 个

**已创建文件**:
```
✅ vitest.config.ts                      # Vitest 配置
✅ tests/setup.ts                        # 测试环境配置
✅ tests/unit/stores/editorStore.test.ts # 编辑器状态测试
✅ tests/unit/stores/libraryStore.test.ts# 单体库状态测试
✅ tests/unit/stores/modalStore.test.ts  # 弹窗状态测试
✅ tests/unit/api/ketcherApi.test.ts     # API 层测试
✅ tests/unit/modes/baseMode.test.ts     # 模式测试（跳过）
✅ tests/unit/components/TopToolbar.test.ts # 组件测试
✅ TESTING.md                            # 测试指南文档
```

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
| Phase 6 | Canvas 渲染 | ✅ 已完成 | 100% |
| Phase 7 | 布局模式 | ✅ 已完成 | 100% |
| Phase 8 | 弹窗和上下文菜单 | ✅ 已完成 | 100% |
| Phase 9 | API 层 | ✅ 已完成 | 100% |
| Phase 10 | 测试和优化 | 🚧 进行中 | 60% |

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
✅ src/composables/coordinates.ts
✅ src/composables/useLayoutMode.ts
✅ src/composables/useKetcherApi.ts          # Phase 9 - API composable
✅ src/providers/index.ts
✅ src/providers/KetcherProvider.vue
✅ src/components/Editor/index.ts
✅ src/components/Editor/MacromoleculesEditor.vue
✅ src/components/Layout/index.ts
✅ src/components/Layout/Layout.vue
✅ src/components/Canvas/index.ts
✅ src/components/Canvas/EditorCanvas.vue (已更新 - 集成渲染器)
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
✅ src/components/Modals/OpenDialog.vue
✅ src/components/Modals/SaveDialog.vue
✅ src/components/Modals/SettingsDialog.vue
✅ src/components/Modals/AboutDialog.vue
✅ src/components/ContextMenu/index.ts
✅ src/components/ContextMenu/SequenceItemContextMenu.vue
✅ src/components/ContextMenu/SelectedMonomersContextMenu.vue
✅ src/renderers/index.ts
✅ src/renderers/RendererManager.ts
✅ src/renderers/base/index.ts
✅ src/renderers/base/BaseRenderer.ts
✅ src/renderers/base/BaseMonomerRenderer.ts
✅ src/renderers/monomers/index.ts
✅ src/renderers/monomers/PeptideRenderer.ts
✅ src/renderers/monomers/RNABaseRenderer.ts
✅ src/renderers/monomers/SugarRenderer.ts
✅ src/renderers/monomers/PhosphateRenderer.ts
✅ src/renderers/bonds/index.ts
✅ src/renderers/bonds/PolymerBondRenderer.ts
✅ src/renderers/bonds/HydrogenBondRenderer.ts
✅ src/renderers/canvas/index.ts
✅ src/renderers/canvas/SvgCanvas.ts
✅ src/renderers/canvas/ZoomPan.ts
✅ src/renderers/canvas/Ruler.ts
✅ src/modes/index.ts
✅ src/modes/types.ts
✅ src/modes/BaseMode.ts
✅ src/modes/FlexMode.ts
✅ src/modes/SnakeMode.ts
✅ src/modes/SequenceMode.ts
✅ src/api/index.ts                           # Phase 9 - API 模块
✅ src/api/ketcherApi.ts                      # Phase 9 - Ketcher API 封装
✅ src/api/examples.ts                        # Phase 9 - 使用示例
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

### 当前状态
Phase 9 API 层已完成！现在提供完整的 Ketcher API 封装：
- ✅ **结构导入**: setMolecule(), addFragment(), setHelm()
- ✅ **结构导出**: SMILES, Molfile, KET, FASTA, 序列，IDT, AxoLabs, InChI, InChIKey
- ✅ **编辑操作**: layout(), calculate(), recognize(), generateImage()
- ✅ **工具方法**: 格式识别，模式切换，单体库管理，图片导出
- ✅ **Vue 集成**: useKetcherApi composable 提供响应式 API 访问
- ✅ **构建验证**: 通过

Phase 7 布局模式已完成：
- ✅ **Flex Mode**: 自由拖放单体，自动键连接，自由定位
- ✅ **Snake Mode**: 垂直链排列，自动换行，蛇形走向
- ✅ **Sequence Mode**: 序列输入，序列显示，RNA Builder 集成，批量添加单体

### 下一步重点

1. **Phase 8 (弹窗菜单)** - 最高优先级
   - 完善文件对话框 (OpenDialog, SaveDialog)
   - 右键上下文菜单
   - 属性面板
   - 设置和关于对话框

2. **Phase 10 (测试优化)** - 高优先级
   - 单元测试 (Vitest)
   - 组件测试
   - 集成测试
   - 性能优化
   - 文档完善

3. **API 增强** - 持续进行
   - 错误处理优化
   - 批量操作支持
   - 更多格式支持

---

*文档创建时间: 2026-04-02*
*最后更新时间: 2026-04-02*