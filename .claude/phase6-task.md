# Phase 6 - Canvas 渲染开发任务

## 任务目标
实现完整的 SVG 渲染功能，包括单体渲染器、键渲染器、选择渲染、缩放平移和标尺组件。

## 需要实现的文件

### 1. 渲染器基础类 (src/renderers/base/)
- `BaseRenderer.ts` - 渲染器基类
- `BaseMonomerRenderer.ts` - 单体渲染器基类

### 2. 单体渲染器 (src/renderers/monomers/)
- `PeptideRenderer.ts` - 肽类单体渲染器
- `RNABaseRenderer.ts` - RNA 碱基渲染器
- `SugarRenderer.ts` - 糖环渲染器
- `PhosphateRenderer.ts` - 磷酸基团渲染器

### 3. 键渲染器 (src/renderers/bonds/)
- `PolymerBondRenderer.ts` - 聚合物键渲染器
- `HydrogenBondRenderer.ts` - 氢键渲染器

### 4. 画布和视图 (src/renderers/canvas/)
- `SvgCanvas.ts` - SVG 画布管理
- `Ruler.ts` - 标尺组件
- `ZoomPan.ts` - 缩放和平移管理

### 5. 渲染管理器 (src/renderers/)
- `RendererManager.ts` - 渲染器管理器

## 参考实现
参考 ketcher-core 中的渲染器实现：
- /Users/lansang/code/ketcher-master/packages/ketcher-core/src/application/render/renderers/

## 技术要求
1. 使用 D3.js 进行 SVG 操作
2. 遵循 Vue 3 组合式 API 模式
3. TypeScript 严格类型检查
4. 与 ketcher-core 的 CoreEditor 集成

## 实现步骤
1. 创建渲染器目录结构
2. 实现 BaseRenderer 基类
3. 实现 BaseMonomerRenderer 基类
4. 实现各个单体渲染器
5. 实现键渲染器
6. 实现画布管理
7. 实现标尺组件
8. 实现缩放平移
9. 集成到 EditorCanvas.vue
10. 测试验证

## 输出
- 所有渲染器源文件
- 类型定义更新
- EditorCanvas.vue 更新
- 导出索引文件
