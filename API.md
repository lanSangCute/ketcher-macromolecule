# API 文档 - Ketcher Macromolecule

## 概述

Ketcher Macromolecule 提供了一套完整的 API 用于大分子编辑器的操作。API 分为以下几个层次：

- **Pinia Stores**: 状态管理
- **Composables**: Vue 组合式 API
- **KetcherApi**: 化学结构操作
- **Components**: UI 组件

---

## 1. Pinia Stores

### 1.1 Editor Store

管理编辑器的核心状态。

**导入**:
```typescript
import { useEditorStore } from '@/stores/editorStore'
```

**状态**:
```typescript
interface EditorStore {
  // State
  ketcherId: string
  isReady: boolean | null
  activeTool: ToolName
  editor: CoreEditor | null
  editorType: EditorType
  editorLayoutMode: LayoutMode
  zoomLevel: number
  isHandToolSelected: boolean
  
  // Getters
  isMacromoleculesMode: boolean
  isSequenceMode: boolean
  hasSelection: boolean
}
```

**操作**:
```typescript
// 初始化
store.init()
store.initKetcherId(id: string)
store.setReady(ready: boolean)

// 编辑器管理
store.setEditor(editor: CoreEditor)
store.destroyEditor()
store.setEditorType(type: EditorType)

// 工具选择
store.selectTool(tool: ToolName)

// 布局模式
store.setLayoutMode(mode: LayoutMode)

// 缩放控制
store.setZoomLevel(level: number)
store.zoomIn()
store.zoomOut()
store.resetZoom()

// 选择管理
store.setSelection(selection: EditorSelection)
store.clearSelection()
```

**使用示例**:
```typescript
const editorStore = useEditorStore()

// 选择工具
editorStore.selectTool(ToolName.hand)

// 缩放
editorStore.zoomIn()

// 切换模式
editorStore.setLayoutMode(LayoutModeType.Flex)
```

### 1.2 Library Store

管理单体库状态。

**导入**:
```typescript
import { useLibraryStore } from '@/stores/libraryStore'
```

**状态**:
```typescript
interface LibraryStore {
  // State
  monomers: MonomerItem[]
  rnaPresets: RNAPreset[]
  favorites: Set<string>
  filter: LibraryFilter
  isLoading: boolean
  
  // Getters
  filteredMonomers: MonomerItem[]
  groupedMonomers: Record<string, MonomerItem[]>
  monomerCount: number
}
```

**操作**:
```typescript
// 单体管理
store.setMonomers(monomers: MonomerItem[])
store.addMonomers(monomers: MonomerItem[])
store.clearMonomers()
store.getMonomerById(id: string): MonomerItem | undefined

// 过滤和搜索
store.setSearch(query: string)
store.setClassFilter(cls: MonomerClass | 'all')
store.toggleFavoritesFilter()

// 收藏
store.toggleFavorite(id: string)
store.isFavorite(id: string): boolean
```

**使用示例**:
```typescript
const libraryStore = useLibraryStore()

// 搜索单体
libraryStore.setSearch('peptide')

// 过滤类别
libraryStore.setClassFilter(MonomerClass.RNA)

// 添加到收藏
libraryStore.toggleFavorite('monomer-123')
```

### 1.3 Modal Store

管理弹窗状态。

**导入**:
```typescript
import { useModalStore } from '@/stores/modalStore'
```

**操作**:
```typescript
// 打开弹窗
store.openModal(type: ModalType, options: ModalOptions)
store.openConfirmDialog(options: ConfirmDialogOptions)
store.openErrorDialog(message: string, title?: string)
store.openOpenDialog()
store.openSaveDialog()
store.openSettingsDialog()
store.openAboutDialog()

// 关闭弹窗
store.closeModal()
store.confirmModal()

// 错误提示
store.showErrorTooltip(text: string)
store.closeErrorTooltip()
```

**使用示例**:
```typescript
const modalStore = useModalStore()

// 打开保存对话框
modalStore.openSaveDialog()

// 打开确认对话框
modalStore.openConfirmDialog({
  title: '确认删除',
  message: '确定要删除选中的单体吗？',
  onConfirm: () => {
    // 执行删除操作
  },
})

// 打开错误提示
modalStore.openErrorDialog('加载失败，请重试')
```

---

## 2. Composables

### 2.2 useKetcherApi

Ketcher API 的 Vue composable 封装。

**导入**:
```typescript
import { useKetcherApi } from '@/composables/useKetcherApi'
```

**返回值**:
```typescript
interface UseKetcherApiReturn {
  // 状态
  isInitialized: ComputedRef<boolean>
  
  // 结构导入
  setMolecule: (structStr: string, options?: SetMoleculeOptions) => Promise<void>
  addFragment: (structStr: string, options?: SetMoleculeOptions) => Promise<void>
  setHelm: (helmStr: string) => Promise<void>
  
  // 结构导出
  getSmiles: () => Promise<string>
  getExtendedSmiles: () => Promise<string>
  getMolfile: () => Promise<string>
  getKet: () => Promise<any>
  getFasta: () => Promise<string>
  getSequence: (format?: string) => Promise<string>
  getIdt: () => Promise<string>
  getInchi: (withAuxInfo?: boolean) => Promise<string>
  getInChIKey: () => Promise<string>
  
  // 编辑操作
  layout: () => Promise<void>
  calculate: (options: CalculateData) => Promise<CalculateResult>
  
  // 工具方法
  containsReaction: () => boolean
  setZoom: (value: number) => void
  exportImage: (format: string, params: any) => Promise<void>
}
```

**使用示例**:
```typescript
const {
  setMolecule,
  getKet,
  getFasta,
  layout,
  isInitialized,
} = useKetcherApi()

// 加载结构
await setMolecule(ketString)

// 导出为 FASTA
const fasta = await getFasta()

// 自动布局
await layout()
```

---

## 3. KetcherApi 类

完整的 Ketcher API 封装类。

**导入**:
```typescript
import { KetcherApi, identifyStructFormat } from '@/api/ketcherApi'
```

### 3.1 结构导入

#### setMolecule(structStr, options?)
设置分子结构。

```typescript
await api.setMolecule('CCO')
await api.setMolecule(ketString, { position: { x: 0, y: 0 } })
```

#### addFragment(structStr, options?)
添加片段。

```typescript
await api.addFragment('CCO')
```

#### setHelm(helmStr)
从 HELM 字符串加载。

```typescript
await api.setHelm('RNA1{[A]}$$$$V2.0')
```

### 3.2 结构导出

#### getSmiles()
获取 SMILES 字符串。

```typescript
const smiles = await api.getSmiles()
```

#### getExtendedSmiles()
获取扩展 SMILES。

```typescript
const extSmiles = await api.getExtendedSmiles()
```

#### getMolfile(format?)
获取 Molfile 格式。

```typescript
const molfile = await api.getMolfile()
```

#### getKet()
获取 KET 格式（Ketcher 原生）。

```typescript
const ket = await api.getKet()
```

#### getFasta()
获取 FASTA 格式。

```typescript
const fasta = await api.getFasta()
```

#### getInchi(withAuxInfo?)
获取 InChI 标识符。

```typescript
const inchi = await api.getInchi()
```

### 3.3 编辑操作

#### layout()
自动布局。

```typescript
await api.layout()
```

#### calculate(options)
计算化学属性。

```typescript
const result = await api.calculate({
  calculate: ['mass', 'formula'],
})
```

### 3.4 工具方法

#### identifyStructFormat(structStr)
自动识别结构格式。

```typescript
import { identifyStructFormat } from '@/api/ketcherApi'

const format = identifyStructFormat('CCO')
// 返回：ImportFormat.SMILES

const format2 = identifyStructFormat(helmString)
// 返回：ImportFormat.HELM
```

#### ExportFormat / ImportFormat 枚举

```typescript
enum ImportFormat {
  SMILES = 'smiles',
  MOLFILE = 'molfile',
  KET = 'ket',
  FASTA = 'fasta',
  HELM = 'helm',
  IDT = 'idt',
  SEQUENCE = 'sequence',
  CML = 'cml',
  CDXML = 'cdxml',
  SDF = 'sdf',
}
```

---

## 4. 类型定义

### ToolName
```typescript
enum ToolName {
  monomer = 'monomer',
  preset = 'preset',
  selectRectangle = 'select-rectangle',
  selectLasso = 'select-lasso',
  selectStructure = 'select-structure',
  bondSingle = 'bond-single',
  bondHydrogen = 'bond-hydrogen',
  erase = 'erase',
  clear = 'clear',
  hand = 'hand',
}
```

### LayoutModeType
```typescript
enum LayoutModeType {
  Flex = 'flex-layout-mode',
  Snake = 'snake-layout-mode',
  Sequence = 'sequence-layout-mode',
}
```

### EditorType
```typescript
enum EditorType {
  Micromolecules = 'micromolecules',
  Macromolecules = 'macromolecules',
}
```

### MonomerClass
```typescript
enum MonomerClass {
  PEPTIDE = 'PEPTIDE',
  RNA = 'RNA',
  DNA = 'DNA',
  SUGAR = 'SUGAR',
  PHOSPHATE = 'PHOSPHATE',
  BASE = 'BASE',
  CHEM = 'CHEM',
}
```

### ModalType
```typescript
enum ModalType {
  Open = 'open',
  Save = 'save',
  Settings = 'settings',
  About = 'about',
  Confirm = 'confirm',
  Error = 'error',
}
```

---

## 5. 完整示例

### 5.1 加载和保存结构

```typescript
<script setup lang="ts">
import { useKetcherApi } from '@/composables'
import { useEditorStore } from '@/stores/editorStore'
import { useModalStore } from '@/stores/modalStore'

const { setMolecule, getKet, getFasta } = useKetcherApi()
const editorStore = useEditorStore()
const modalStore = useModalStore()

// 打开文件
async function openFile(file: File) {
  const text = await file.text()
  try {
    await setMolecule(text)
    editorStore.setReady(true)
  } catch (error) {
    modalStore.openErrorDialog('文件加载失败：' + error.message)
  }
}

// 保存文件
async function saveFile() {
  try {
    const ket = await getKet()
    const blob = new Blob([JSON.stringify(ket)], { type: 'application/json' })
    
    // 下载文件
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'structure.ket'
    a.click()
    URL.revokeObjectURL(url)
  } catch (error) {
    modalStore.openErrorDialog('保存失败：' + error.message)
  }
}
</script>
```

### 5.2 切换布局模式

```typescript
<script setup lang="ts">
import { useEditorStore } from '@/stores/editorStore'
import { LayoutModeType } from '@/types'

const editorStore = useEditorStore()

function switchToFlextMode() {
  editorStore.setLayoutMode(LayoutModeType.Flex)
}

function switchToSnakeMode() {
  editorStore.setLayoutMode(LayoutModeType.Snake)
}

function switchToSequenceMode() {
  editorStore.setLayoutMode(LayoutModeType.Sequence)
}
</script>
```

### 5.3 搜索和过滤单体

```typescript
<script setup lang="ts">
import { useLibraryStore } from '@/stores/libraryStore'
import { MonomerClass } from '@/types'

const libraryStore = useLibraryStore()

// 搜索
function searchMonomers(query: string) {
  libraryStore.setSearch(query)
}

// 过滤类别
function filterByClass(cls: MonomerClass) {
  libraryStore.setClassFilter(cls)
}

// 获取过滤后的单体
const filteredMonomers = computed(() => libraryStore.filteredMonomers)

// 获取分组后的单体
const groupedMonomers = computed(() => libraryStore.groupedMonomers)
</script>
```

---

## 6. 错误处理

所有 API 方法都可能抛出错误，建议使用 try-catch 处理：

```typescript
try {
  await setMolecule(invalidString)
} catch (error) {
  console.error('加载失败:', error.message)
  modalStore.openErrorDialog('无法加载结构：' + error.message)
}
```

---

## 7. 最佳实践

### 7.1 状态管理
- 使用 Pinia stores 管理全局状态
- 避免直接修改 store 状态，使用 actions
- 在组件卸载时清理编辑器

### 7.2 性能优化
- 大型单体库使用虚拟滚动
- 避免频繁的 store 更新
- 使用计算属性缓存结果

### 7.3 错误处理
- 所有异步操作都要捕获错误
- 向用户显示友好的错误信息
- 记录详细错误日志用于调试

---

*最后更新：2026-04-02*
