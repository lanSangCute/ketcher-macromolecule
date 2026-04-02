# Phase 7 - 布局模式实现总结

## 完成时间
2026-04-02

## 实现内容

### 1. 核心模式类 (src/modes/)

#### BaseMode.ts
- 所有布局模式的抽象基类
- 实现了通用的模式切换逻辑
- 提供剪贴板操作（复制/粘贴/剪切）的基础实现
- 键盘事件处理框架

#### FlexMode.ts
**功能特性**:
- ✅ 自由拖放单体到任意位置
- ✅ 自动键连接检测
- ✅ 自由定位和移动
- ✅ 通过 `applyFlexLayoutMode()` 实现布局

**关键方法**:
- `initialize()`: 应用灵活布局到所有实体
- `getNewNodePosition()`: 获取鼠标最后位置作为新节点位置
- `applyAdditionalPasteOperations()`: 处理粘贴后的额外操作

#### SnakeMode.ts
**功能特性**:
- ✅ 垂直链排列
- ✅ 自动换行
- ✅ 蛇形走向布局
- ✅ 自动滚动到左上角
- ✅ 通过 `applySnakeLayout()` 实现布局

**关键方法**:
- `initialize()`: 应用蛇形布局
- `getNewNodePosition()`: 获取右下角位置作为新节点位置
- `scrollForView()`: 滚动到左上角显示

#### SequenceMode.ts
**功能特性**:
- ✅ 序列输入和编辑模式
- ✅ 序列显示和可视化
- ✅ RNA Builder 集成
- ✅ 批量添加单体
- ✅ 支持编辑模式/非编辑模式切换
- ✅ 支持同步编辑/反义链编辑切换
- ✅ 通过 `applyMonomersSequenceLayout()` 实现布局

**关键方法**:
- `initialize()`: 应用序列布局
- `turnOnEditMode()`: 进入编辑模式
- `turnOffEditMode()`: 退出编辑模式
- `startNewSequence()`: 开始新序列
- `getNewNodePosition()`: 根据编辑状态获取位置

### 2. 类型定义 (src/modes/types.ts)

```typescript
enum LayoutModeType {
  Flex = 'flex-layout-mode',
  Snake = 'snake-layout-mode',
  Sequence = 'sequence-layout-mode',
}
```

- 定义了三种布局模式类型
- 提供了模式映射 `modesMap`
- 定义了默认模式 `DEFAULT_LAYOUT_MODE`

### 3. 工具函数 (src/composables/coordinates.ts)

```typescript
Coordinates.canvasToModel(canvasPoint)  // 画布坐标转模型坐标
Coordinates.modelToCanvas(modelPoint)   // 模型坐标转画布坐标
```

- 提供坐标转换功能
- 支持缩放和平移变换

### 4. 模式管理 Composable (src/composables/useLayoutMode.ts)

**状态管理**:
- `currentMode`: 当前模式实例
- `isInitializing`: 初始化状态
- `layoutMode`: 当前布局模式类型
- `isFlexMode`, `isSnakeMode`, `isSequenceMode`: 模式判断
- `isSequenceEditMode`: 序列编辑模式状态

**核心方法**:
- `initializeMode()`: 初始化指定模式
- `setFlexMode()`, `setSnakeMode()`, `setSequenceMode()`: 模式切换
- `setLayoutMode()`: 通用模式设置
- `handleKeyDown()`: 键盘事件处理
- `enterSequenceEditMode()`, `exitSequenceEditMode()`: 编辑模式切换
- `startNewSequence()`: 开始新序列

## 与 ketcher-core 的集成

### DrawingEntitiesManager 集成
模式实现深度集成了 ketcher-core 的 `DrawingEntitiesManager` 类：

```typescript
// Flex Mode
editor.drawingEntitiesManager.applyFlexLayoutMode(true)

// Snake Mode  
editor.drawingEntitiesManager.applySnakeLayout(true)

// Sequence Mode
editor.drawingEntitiesManager.applyMonomersSequenceLayout()
editor.drawingEntitiesManager.clearCanvas()
```

### CoreEditor 事件系统
通过 CoreEditor 的事件系统实现模式切换：

```typescript
editor.events.layoutModeChange.dispatch(mode)
editor.events.selectSelectionTool.dispatch()
editor.events.toggleSequenceEditMode.dispatch(true)
```

## UI 集成

### TopToolbar 更新
在顶部工具栏添加了布局模式切换按钮：

```vue
<el-radio-group v-model="currentLayoutMode" @change="handleLayoutModeChange">
  <el-radio-button value="flex">Flex 模式</el-radio-button>
  <el-radio-button value="snake">Snake 模式</el-radio-button>
  <el-radio-button value="sequence">序列模式</el-radio-button>
</el-radio-group>
```

### MacromoleculesEditor 集成
主编辑器组件已支持模式切换：

```typescript
function handleModeChange(mode: LayoutMode) {
  setLayoutMode(mode)
  emit('mode', mode)
}
```

## 构建验证

✅ 构建成功通过
- 无 TypeScript 错误
- 无编译错误
- 输出文件大小正常

```
dist/index.html                      0.48 kB
dist/assets/index-ChKNAYKd.css     355.84 kB
dist/assets/index-DhC3u2br.js    6,762.19 kB
dist/assets/main-Co12XZv7.js    16,225.84 kB
```

## 文件清单

### 新增文件 (8 个)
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

### 更新文件 (3 个)
```
✅ src/composables/index.ts              # 导出新增 composables
✅ src/composables/useCoreEditor.ts      # 导出 CoreEditor 类型
✅ src/components/Toolbars/TopToolbar.vue # 添加模式切换功能
✅ project.md                            # 更新进度和文档
```

## 代码统计

- **新增代码行数**: ~1200 行
- **TypeScript 文件**: 8 个
- **构建验证**: ✅ 通过

## 下一步工作

### Phase 8 - 弹窗和上下文菜单
- 完善文件对话框（打开/保存）
- 右键菜单功能
- 属性面板

### Phase 9 - API 层
- 结构导入导出方法
- HELM/FASTA/SMILES 格式支持
- 与 ketcher-core 的 Ketcher API 集成

### Phase 10 - 测试和优化
- 单元测试
- 性能优化
- 文档完善

## 技术亮点

1. **深度集成 ketcher-core**: 直接复用核心化学引擎，确保功能一致性
2. **TypeScript 类型安全**: 完整的类型定义，编译时错误检查
3. **Vue3 Composition API**: 使用 composables 管理模式逻辑，可复用性强
4. **Pinia 状态管理**: 与 Vue3 生态系统完美集成
5. **模式切换平滑**: 支持撤销/重做，用户体验流畅

## 注意事项

1. **坐标转换**: 使用 `Coordinates` 工具类进行画布和模型坐标转换
2. **模式初始化**: 切换模式时需要调用 `initialize()` 方法
3. **编辑模式**: Sequence Mode 有特殊的编辑模式，需要单独管理
4. **事件订阅**: 通过 CoreEditor 事件系统监听模式变化

---

*Phase 7 完成于 2026-04-02*
