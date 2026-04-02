# 使用指南 - Ketcher Macromolecule

## 快速开始

### 1. 安装依赖

```bash
cd /Users/lansang/code/ketcher-macromolecule
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3024 查看编辑器。

### 3. 构建生产版本

```bash
npm run build
npm run preview  # 预览生产构建
```

---

## 编辑器界面

### 界面布局

```
┌─────────────────────────────────────────────────────┐
│  Top Toolbar (文件、编辑、视图、帮助)                 │
├──────────┬──────────────────────────┬───────────────┤
│          │                          │               │
│  Left    │      Canvas (画布)        │   Right       │
│  Toolbar │                          │   (Library)   │
│          │                          │               │
├──────────┴──────────────────────────┴───────────────┤
│  Bottom Toolbar (属性面板)                            │
└─────────────────────────────────────────────────────┘
```

### 工具栏说明

#### 顶部工具栏 (Top Toolbar)
- **文件操作**: 打开、保存、导出
- **编辑操作**: 撤销、重做、复制、粘贴
- **视图操作**: 缩放、全屏
- **帮助**: 设置、关于

#### 左侧工具栏 (Left Toolbar)
- **选择工具**: 矩形选择、套索选择
- **单体工具**: 添加单体、预设
- **化学键工具**: 单键、氢键
- **编辑工具**: 擦除、清空
- **手形工具**: 平移画布

#### 右侧面板 (Library)
- **单体库**: 显示所有可用单体
- **分类筛选**: 按类别过滤（肽、RNA、糖等）
- **搜索**: 快速查找单体
- **收藏**: 常用单体快速访问

---

## 基本操作

### 1. 打开文件

1. 点击顶部工具栏的 **打开** 按钮
2. 选择文件或直接拖拽文件到上传区域
3. 支持格式：
   - **KET**: Ketcher 原生格式
   - **MOL/SDF**: 化学结构格式
   - **SMILES**: 线性分子表示
   - **HELM**: 大分子编辑语言
   - **FASTA**: 序列格式

### 2. 添加单体

#### 方法一：从单体库拖拽
1. 在右侧单体库中找到需要的单体
2. 拖拽单体到画布上
3. 释放鼠标放置单体

#### 方法二：使用单体工具
1. 选择左侧工具栏的 **单体工具**
2. 在单体库中点击选择单体
3. 在画布上点击放置

### 3. 创建化学键

#### 自动连接
- 在 Flex 模式下，拖拽单体靠近另一个单体时会自动创建键

#### 手动创建
1. 选择 **单键工具**
2. 点击第一个单体（连接点）
3. 拖拽到第二个单体（连接点）
4. 释放鼠标创建键

### 4. 选择和编辑

#### 选择单体
- **矩形选择**: 拖拽选择框
- **套索选择**: 自由绘制选择区域
- **单选**: 点击单体

#### 移动单体
1. 使用 **选择工具** 选中单体
2. 拖拽到目标位置

#### 删除单体
1. 选中单体
2. 按 `Delete` 键或使用 **擦除工具**

#### 旋转和翻转
1. 选中单体
2. 右键点击选择 **旋转** 或 **翻转**
3. 或使用浮动工具栏

### 5. 缩放和平移

#### 缩放
- **鼠标滚轮**: 向上放大，向下缩小
- **快捷键**: `Ctrl +` / `Ctrl -`
- **工具栏**: 点击放大/缩小按钮
- **重置**: `Ctrl + 0` 或点击重置缩放

#### 平移
- **手形工具**: 选择后拖拽画布
- **空格键**: 按住空格 + 拖拽
- **中键**: 按住鼠标中键拖拽

---

## 布局模式

Ketcher Macromolecule 支持三种布局模式：

### 1. Flex Mode (灵活布局)

**特点**:
- 自由拖放单体到任意位置
- 自动检测并创建键连接
- 适合自定义结构

**使用方法**:
```typescript
// 通过工具栏切换
// 或编程方式
editorStore.setLayoutMode(LayoutModeType.Flex)
```

### 2. Snake Mode (蛇形布局)

**特点**:
- 垂直链排列
- 自动换行
- 蛇形走向（左→右→下→左）
- 适合长链大分子

**使用方法**:
```typescript
editorStore.setLayoutMode(LayoutModeType.Snake)
```

### 3. Sequence Mode (序列模式)

**特点**:
- 序列输入和编辑
- 一键生成结构
- 支持批量添加单体
- 适合已知序列的大分子

**使用方法**:
```typescript
editorStore.setLayoutMode(LayoutModeType.Sequence)

// 输入序列（如：A-R-G-P-K）
// 点击"生成"按钮
```

---

## 文件格式

### 导入格式

#### KET (推荐)
Ketcher 原生格式，保留所有编辑信息。
```json
{
  "roots": [],
  "rgroups": [],
  "monomers": [...]
}
```

#### SMILES
线性分子表示法。
```
CCO  # 乙醇
```

#### Molfile
标准化学结构格式。
```
  Mrv2007
  0  0  0     0  0            999 V3000
M  END
```

#### HELM
大分子编辑语言。
```
RNA1{[A]}$$$$V2.0
```

#### FASTA
蛋白质/DNA 序列。
```
>protein_name
ACDEFGHIKLMNPQRSTVWY
```

### 导出格式

支持导出为以上所有格式，以及：
- **PNG**: 位图图片
- **SVG**: 矢量图
- **InChI**: 国际化学标识符

---

## 快捷键

### 通用
| 快捷键 | 功能 |
|--------|------|
| `Ctrl + O` | 打开文件 |
| `Ctrl + S` | 保存文件 |
| `Ctrl + Z` | 撤销 |
| `Ctrl + Y` | 重做 |
| `Ctrl + C` | 复制 |
| `Ctrl + V` | 粘贴 |
| `Delete` | 删除选中 |
| `Ctrl + A` | 全选 |
| `Esc` | 取消选择/关闭工具 |

### 视图
| 快捷键 | 功能 |
|--------|------|
| `Ctrl + +` | 放大 |
| `Ctrl + -` | 缩小 |
| `Ctrl + 0` | 重置缩放 |
| `F` | 适应窗口 |
| `Space` | 手形工具（临时） |

### 工具
| 快捷键 | 功能 |
|--------|------|
| `V` | 选择工具 |
| `H` | 手形工具 |
| `B` | 化学键工具 |
| `E` | 擦除工具 |
| `M` | 单体工具 |

---

## 高级功能

### 1. 单体库管理

#### 添加自定义单体
1. 准备单体数据（KET 或 SDF 格式）
2. 通过 API 导入：
```typescript
const libraryStore = useLibraryStore()
const customMonomer = {
  id: 'custom-1',
  props: {
    MonomerName: 'My Monomer',
    MonomerClass: MonomerClass.PEPTIDE,
    // ... 其他属性
  }
}
libraryStore.addMonomers([customMonomer])
```

#### 收藏单体
- 点击单体卡片上的 ❤️ 图标
- 在过滤中选择"收藏"查看

### 2. 结构验证

编辑器会自动验证结构：
- 检查未饱和的化学键
- 警告不合理的连接
- 提示缺失的原子

### 3. 批量操作

#### 批量添加单体
```typescript
const { addFragment } = useKetcherApi()

// 批量添加多个片段
await Promise.all([
  addFragment('CCO'),
  addFragment('CCN'),
])
```

#### 批量导出
```typescript
const { getSmiles, getMolfile, getKet } = useKetcherApi()

const [smiles, molfile, ket] = await Promise.all([
  getSmiles(),
  getMolfile(),
  getKet(),
])
```

---

## 常见问题

### Q: 如何导入蛋白质序列？
A: 使用 **Sequence Mode**，输入 FASTA 格式序列，点击生成。

### Q: 如何导出为图片？
A: 点击 **文件** > **导出** > **图片**，选择 PNG 或 SVG 格式。

### Q: 化学键方向不对怎么办？
A: 使用 **旋转工具** 调整单体方向，或手动拖拽连接点。

### Q: 如何编辑已有结构？
A: 打开文件后，使用选择工具选中单体或键，然后进行编辑。

### Q: 支持哪些大分子类型？
A: 支持蛋白质（肽）、RNA、DNA、糖类及其复合物。

---

## 编程接口

### 在代码中使用编辑器

```typescript
// 获取 API 实例
const { setMolecule, getKet, layout } = useKetcherApi()

// 加载结构
await setMolecule('CCO')

// 自动布局
await layout()

// 导出结构
const ket = await getKet()
```

### 监听编辑器事件

```typescript
import { useEditorStore } from '@/stores/editorStore'

const editorStore = useEditorStore()

// 监听就绪状态
watch(() => editorStore.isReady, (ready) => {
  if (ready) {
    console.log('编辑器已就绪')
  }
})

// 监听选择变化
watch(() => editorStore.selection, (selection) => {
  console.log('选中:', selection)
})
```

---

## 性能建议

### 大型结构优化

1. **分批加载**: 对于大型结构，分批添加片段
2. **降低缩放级别**: 低缩放时减少渲染细节
3. **使用序列模式**: 比手动拖拽更高效

### 内存管理

1. **及时清理**: 不再使用的结构调用 `destroyEditor()`
2. **避免重复加载**: 检查 `isReady` 状态
3. **限制撤销历史**: 在设置中调整撤销步数

---

## 技术支持

- **文档**: 查看 `API.md` 和 `TESTING.md`
- **问题反馈**: 提交 Issue
- **开发文档**: 查看 `project.md`

---

*最后更新：2026-04-02*
