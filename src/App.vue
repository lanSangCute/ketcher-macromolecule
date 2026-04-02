<template>
  <div class="app-container">
    <!-- Mode Switcher -->
    <div class="mode-switcher">
      <el-radio-group v-model="editorMode" size="small" @change="handleModeChange">
        <el-radio-button value="macromolecules">大分子模式</el-radio-button>
        <el-radio-button value="micromolecules">小分子模式</el-radio-button>
      </el-radio-group>
    </div>

    <!-- Editor -->
    <MacromoleculesEditor
      :mode="editorMode === 'macromolecules' ? EditorType.Macromolecules : EditorType.Micromolecules"
      :show-library="editorMode === 'macromolecules'"
      :show-properties="false"
      :monomers-library-replace="testMonomerLibrary"
      @init="onEditorInit"
      @change="onEditorChange"
      @selection="onSelectionChange"
      @zoom="onZoomChange"
      @select-monomer="handleSelectMonomer"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import MacromoleculesEditor from '@/components/Editor/MacromoleculesEditor.vue'
import { EditorType } from '@/types'
import { ToolName } from 'ketcher-core'
import { useEditorStore } from '@/stores/editorStore'
import testMonomerLibrary from '@/data/test-monomer-library.json'

const editorStore = useEditorStore()

const editorMode = ref<'macromolecules' | 'micromolecules'>('macromolecules')

function handleModeChange(mode: string) {
  console.log('Editor mode changed to:', mode)
}

function handleSelectMonomer(monomer: any) {
  console.log('Monomer selected:', monomer)
  editorStore.setSelectedMonomer(monomer)
  ElMessage.success(`已选择单体: ${monomer.label || monomer.name}`)
}

function onEditorInit(editor: any) {
  console.log('Editor initialized:', editor)
  ElMessage.success('编辑器初始化完成')
}

function onEditorChange(data: any) {
  console.log('Editor changed:', data)
}

function onSelectionChange(selection: any) {
  console.log('Selection changed:', selection)
}

function onZoomChange(level: number) {
  console.log('Zoom changed:', level)
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f7fa;
}

.mode-switcher {
  position: absolute;
  top: 4px;
  right: 60px;
  z-index: 1000;
}
</style>