# 🧬 大分子编辑器 (Ketcher + Vue3)

基于 Ketcher 和 Vue3 的大分子结构编辑器，支持蛋白质、核酸等生物大分子的绘制和编辑。

## ✨ 功能特性

- 🎨 **分子绘制** - 完整的化学结构编辑功能
- 🧬 **大分子支持** - 支持氨基酸、核苷酸等生物大分子
- 📤 **多格式导出** - SMILES、Molfile、SVG
- 🔄 **撤销/重做** - 完整的操作历史
- 💾 **本地保存** - 导出为标准化学文件格式
- 🎯 **Vue3 + Element Plus** - 现代化 UI 界面

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

访问 http://localhost:3000 即可使用编辑器。

## 📁 项目结构

```
ketcher-macromolecule/
├── src/
│   ├── components/
│   │   └── KetcherEditor.vue  # Ketcher iframe 封装组件
│   ├── App.vue                 # 主应用界面
│   └── main.js                 # 入口文件
├── index.html
├── package.json
└── vite.config.js
```

## 🔧 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **Vite** - 下一代前端构建工具
- **Element Plus** - Vue 3 组件库
- **Ketcher** - Web 版分子编辑器 (EPAM)

## 📝 使用说明

### 基本操作

1. **绘制分子** - 使用左侧工具栏选择工具，在画布上绘制
2. **保存文件** - 点击顶部"保存"按钮导出 Molfile
3. **导出格式** - 通过"导出"下拉菜单选择 SMILES/Molfile/SVG

### 快捷键

- `Ctrl+Z` - 撤销
- `Ctrl+Y` - 重做
- `Delete` - 删除选中元素

## 🔗 相关链接

- [Ketcher 官方文档](https://lifescience.opensource.epam.com/ketcher/)
- [Vue3 文档](https://vuejs.org/)
- [Element Plus](https://element-plus.org/)

## 📄 许可证

Apache 2.0 (Ketcher)
