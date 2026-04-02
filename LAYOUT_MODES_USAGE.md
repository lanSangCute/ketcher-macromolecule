# 布局模式使用指南

## 快速开始

### 1. 基本使用

在 `MacromoleculesEditor` 组件中，布局模式会自动初始化：

```vue
<template>
  <MacromoleculesEditor
    ketcherId="my-editor"
    :layoutMode="LayoutModeType.Flex"
    @mode-change="handleModeChange"
  />
</template>

<script setup lang="ts">
import { LayoutModeType } from '@/types'
import MacromoleculesEditor from '@/components/Editor/MacromoleculesEditor.vue'

function handleModeChange(mode: LayoutModeType) {
  console.log('Layout mode changed to:', mode)
}
</script>
```

### 2. 使用 useLayoutMode Composable

在自定义组件中管理模式：

```typescript
import { useLayoutMode } from '@/composables'

const {
  // 状态
  layoutMode,
  isFlexMode,
  isSnakeMode,
  isSequenceMode,
  isSequenceEditMode,
  
  // 方法
  setFlexMode,
  setSnakeMode,
  setSequenceMode,
  toggleSequenceEditMode,
  startNewSequence,
} = useLayoutMode()

// 切换到 Flex 模式
setFlexMode()

// 切换到 Snake 模式
setSnakeMode()

// 切换到 Sequence 模式
setSequenceMode()

// 进入序列编辑模式
toggleSequenceEditMode()

// 开始新序列
startNewSequence(0) // 在第 0 行后开始新序列
```

### 3. 模式特性说明

#### Flex Mode (灵活布局)

**使用场景**: 自由绘制大分子结构，随意摆放单体

**特点**:
- 可以从单体库拖放单体到任意位置
- 自动检测并创建键连接
- 支持手动移动单体
- 适合创造性编辑

**示例**:
```typescript
// 用户操作：从单体库拖拽单体到画布
// 结果：单体出现在鼠标位置，自动创建键连接
```

#### Snake Mode (蛇形布局)

**使用场景**: 查看和编辑长链大分子，如蛋白质序列

**特点**:
- 自动垂直排列单体链
- 自动换行（到达右边界后换到下一行）
- 蛇形走向（S 形排列）
- 自动滚动到左上角

**示例**:
```typescript
// 用户操作：切换到 Snake 模式
// 结果：所有单体自动排列成蛇形链
```

#### Sequence Mode (序列编辑)

**使用场景**: 编辑 RNA/DNA/肽序列，类似文本编辑

**特点**:
- 序列输入（键盘输入单体）
- 序列显示（线性排列）
- RNA Builder 集成
- 支持编辑模式和非编辑模式

**编辑模式**:
```typescript
// 进入编辑模式
toggleSequenceEditMode()

// 在编辑模式下，可以通过键盘输入序列
// A, C, G, U (RNA)
// A, C, G, T (DNA)
// 氨基酸单字母代码 (肽)
```

**同步编辑 vs 反义链编辑**:
```typescript
// 同步编辑（默认）- 同时编辑正义链和反义链
setSyncEditMode(true)

// 只编辑正义链
setSyncEditMode(false)

// 只编辑反义链
// (在 SequenceMode 内部通过 isAntisenseEditMode 控制)
```

### 4. 键盘快捷键 (Sequence Mode)

在序列编辑模式下支持的快捷键：

| 按键 | 功能 |
|------|------|
| `A/C/G/U/T` | 添加对应碱基 |
| `P` | 添加磷酸基团 |
| `←/→` | 移动光标 |
| `↑/↓` | 在正义链/反义链间切换 |
| `Enter` | 开始新序列 |
| `Delete/Backspace` | 删除单体 |
| `Escape` | 退出编辑模式 |
| `Space` | 断开链（反义链编辑模式） |
| `-` | 断开互补链 |

### 5. 模式切换流程

```
Flex Mode
    ↓
    用户点击工具栏切换
    ↓
Snake Mode
    ↓
    用户点击工具栏切换
    ↓
Sequence Mode
    ↓
    用户双击序列项
    ↓
Sequence Edit Mode
```

### 6. 完整示例

```vue
<template>
  <div class="editor-container">
    <!-- 自定义工具栏 -->
    <div class="toolbar">
      <button @click="setFlexMode" :class="{ active: isFlexMode }">
        Flex 模式
      </button>
      <button @click="setSnakeMode" :class="{ active: isSnakeMode }">
        Snake 模式
      </button>
      <button @click="setSequenceMode" :class="{ active: isSequenceMode }">
        序列模式
      </button>
      
      <button 
        v-if="isSequenceMode" 
        @click="toggleSequenceEditMode"
      >
        {{ isSequenceEditMode ? '退出编辑' : '进入编辑' }}
      </button>
      
      <button 
        v-if="isSequenceMode && isSequenceEditMode"
        @click="startNewSequence"
      >
        新序列
      </button>
    </div>
    
    <!-- 编辑器 -->
    <MacromoleculesEditor ref="editorRef" />
    
    <!-- 状态显示 -->
    <div class="status-bar">
      当前模式：{{ layoutMode }}
      <span v-if="isSequenceEditMode"> (编辑中)</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useLayoutMode } from '@/composables'
import MacromoleculesEditor from '@/components/Editor/MacromoleculesEditor.vue'

const editorRef = ref()

const {
  layoutMode,
  isFlexMode,
  isSnakeMode,
  isSequenceMode,
  isSequenceEditMode,
  setFlexMode,
  setSnakeMode,
  setSequenceMode,
  toggleSequenceEditMode,
  startNewSequence,
} = useLayoutMode()

function startNewSequence() {
  // 在最后一行后开始新序列
  startNewSequence(-1)
}
</script>

<style scoped>
.editor-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.toolbar {
  display: flex;
  gap: 8px;
  padding: 8px;
  background: #f5f5f5;
}

.toolbar button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
}

.toolbar button.active {
  background: #409eff;
  color: white;
  border-color: #409eff;
}

.status-bar {
  padding: 8px;
  background: #f5f5f5;
  border-top: 1px solid #ddd;
}
</style>
```

### 7. 注意事项

#### 性能考虑
- 模式切换会触发重绘，避免频繁切换
- 大量单体时，Snake Mode 可能需要几秒布局时间

#### 状态保存
- 切换模式前建议保存当前状态
- 模式信息不包含在结构数据中，需要单独保存

#### 兼容性
- Flex Mode 最通用，适合所有场景
- Snake Mode 适合长链展示
- Sequence Mode 适合序列编辑

#### 错误处理
```typescript
try {
  setSequenceMode()
} catch (error) {
  console.error('模式切换失败:', error)
  // 回退到 Flex 模式
  setFlexMode()
}
```

### 8. 调试技巧

#### 查看当前模式
```typescript
console.log('Current mode:', layoutMode.value)
console.log('Is sequence edit mode:', isSequenceEditMode.value)
```

#### 监听模式变化
```typescript
watch(layoutMode, (newMode, oldMode) => {
  console.log(`Mode changed from ${oldMode} to ${newMode}`)
})
```

#### 检查模式实例
```typescript
const { currentMode } = useLayoutMode()
console.log('Mode instance:', currentMode.value)
console.log('Mode name:', currentMode.value?.modeName)
```

---

*最后更新：2026-04-02*
