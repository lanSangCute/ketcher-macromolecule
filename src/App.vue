<template>
  <div class="app-container">
    <!-- Mode Switcher -->
    <div class="mode-switcher">
      <el-radio-group v-model="editorMode" size="small" @change="handleModeChange">
        <el-radio-button value="macromolecules">大分子模式</el-radio-button>
        <el-radio-button value="micromolecules">小分子模式</el-radio-button>
      </el-radio-group>
      <!-- Demo buttons for HELM -->
      <el-button-group v-if="editorMode === 'macromolecules'" style="margin-left: 12px;">
        <el-button size="small" @click="loadDemoHelm('simple')">简单肽链</el-button>
        <el-button size="small" @click="loadDemoHelm('complex')">复杂肽链</el-button>
        <el-button size="small" @click="loadDemoHelm('RNA')">RNA 链</el-button>
        <el-button size="small" type="success" @click="testDirectAddMonomer">测试添加单体</el-button>
      </el-button-group>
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

// Demo HELM strings for testing
const demoHelmStrings = {
  // Simple peptide: A-G-V (NOTE: use PEPTIDE not SIMPLE)
  simple: 'PEPTIDE1{A.G.V}$PEPTIDE1,PEPTIDE,SS',
  // Complex peptide with modifications
  complex: 'PEPTIDE1{[Ac]A.C.D.E.F.G.H.I.K.[Am]}$PEPTIDE1,PEPTIDE,SS',
  // RNA chain
  RNA: 'RNA1{A.U.G.C}$RNA1,RNA,SS',
  // Complex multi-component HELM (RNA + Peptide + Chemical connector)
  complexMulti: 'RNA1{R(A)P.R(G)P.R(C)P.R(U)}|PEPTIDE1{A.C.D.E.F}|CHEM1{SMCC}$RNA1,CHEM1,1:R1-1:R1:PEPTIDE1,CHEM1,1:R1-1:R2$$$V2.0',
}

async function loadDemoHelm(type: 'simple' | 'complex' | 'RNA' | 'complexMulti') {
  const editor = (window as any).ketcherEditor
  if (!editor) {
    ElMessage.warning('编辑器未初始化')
    return
  }

  const helmString = demoHelmStrings[type]
  console.log(`Loading HELM demo: ${type}`)
  console.log('HELM string:', helmString)

  try {
    // Method 1: Try to get ketcher instance and use setHelm/setMolecule
    const { ketcherProvider, CoreEditor } = await import('ketcher-core')
    
    // Get ketcher instance by ID from editor
    const ketcherId = editorStore.ketcherId
    console.log('Ketcher ID:', ketcherId)
    
    if (ketcherId) {
      const ketcher = ketcherProvider.getKetcher(ketcherId)
      console.log('Got ketcher instance:', !!ketcher)
      console.log('ketcher keys:', ketcher ? Object.keys(ketcher).slice(0, 20) : 'none')
      
      if (ketcher && ketcher.structService) {
        console.log('Using structService to convert HELM...')
        
        // Use structService to convert HELM to KET
        try {
          // Import ChemicalMimeType enum
          const { ChemicalMimeType } = await import('ketcher-core')
          
          const convertResult = await ketcher.structService.convert({
            struct: helmString,
            input_format: ChemicalMimeType.HELM,
            output_format: ChemicalMimeType.KET,
          })
          console.log('Convert result:', convertResult)
          
          if (convertResult && convertResult.struct) {
            const ketString = convertResult.struct
            console.log('KET string:', ketString.substring(0, 200))
            
            // Try setMolecule with KET string
            if (typeof ketcher.setMolecule === 'function') {
              console.log('Using setMolecule with KET...')
              const result = await ketcher.setMolecule(ketString)
              console.log('setMolecule result:', result)
              ElMessage.success(`已加载 ${type} HELM`)
              return
            }
          }
        } catch (e: any) {
          console.error('Convert error:', e)
          ElMessage.error(`转换失败: ${e.message}`)
        }
        
        // Fallback: try setHelm directly (requires proper monomer library setup)
        if (typeof ketcher.setHelm === 'function') {
          console.log('Using setHelm directly...')
          // Set macromolecules mode flag before calling setHelm
          ;(window as any).isPolymerEditorTurnedOn = true
          
          try {
            const result = await ketcher.setHelm(helmString)
            console.log('setHelm result:', result)
            
            // Try to render using parseAndAddMacromoleculesOnCanvas as fallback
            if (!result) {
              console.log('setHelm returned undefined, trying alternative method...')
              const { parseAndAddMacromoleculesOnCanvas } = await import('ketcher-core')
              const coreEditor = CoreEditor.provideEditorInstance()
              if (coreEditor && coreEditor.structService) {
                await parseAndAddMacromoleculesOnCanvas(helmString, coreEditor.structService as any)
              }
            }
            
            ElMessage.success(`已加载 ${type} HELM`)
            return
          } catch (e: any) {
            console.error('setHelm error:', e)
          }
        }
      } else {
        console.log('No structService available')
      }
    } else {
      console.log('No ketcherId found in store')
    }

    // Method 2: Try CoreEditor directly
    const coreEditor = CoreEditor.provideEditorInstance()
    if (coreEditor) {
      console.log('Got CoreEditor instance')
      
      // Check if there's a loadHelm or similar method
      if (typeof (coreEditor as any).loadHelm === 'function') {
        await (coreEditor as any).loadHelm(helmString)
        ElMessage.success(`已加载 ${type} HELM`)
        return
      }
    }

    // Method 3: Fallback - show HELM string in message
    console.log('Using fallback - showing HELM string')
    ElMessage.info(`HELM: ${helmString}`)
    
  } catch (e: any) {
    console.error('Failed to load HELM:', e)
    ElMessage.error(`加载失败: ${e.message}`)
  }
}

// Test function to directly add a monomer to canvas via CoreEditor events
async function testDirectAddMonomer() {
  const editor = (window as any).ketcherEditor
  if (!editor) {
    ElMessage.warning('编辑器未初始化')
    return
  }

  console.log('Testing direct monomer add...')
  console.log('Editor events:', Object.keys(editor.events || {}))
  console.log('Monomers library:', editor.monomersLibrary?.slice(0, 3))

  // Get a monomer from the library (use G - Glycine which exists)
  const monomers = editor.monomersLibrary
  const monomer = monomers?.find((m: any) => m.label === 'G')
  
  if (!monomer) {
    ElMessage.warning('未找到单体 G (Glycine)')
    console.log('Available monomers:', monomers?.map((m: any) => m.label))
    return
  }

  console.log('Found monomer:', monomer.label, monomer.props?.MonomerName)
  console.log('Monomer props:', monomer.props)

  // Add all required properties for rendering
  if (!monomer.colorScheme) {
    monomer.colorScheme = {
      regular: '#E6A23C',  // Default peptide color
      hover: '#F0C78A',
    }
  }
  
  // Ensure props.MonomerNaturalAnalogCode is set (required for getPeptideColor)
  if (!monomer.props?.MonomerNaturalAnalogCode) {
    monomer.props = monomer.props || {}
    monomer.props.MonomerNaturalAnalogCode = monomer.label
    monomer.props.MonomerName = monomer.props.MonomerName || monomer.label
    monomer.props.Name = monomer.props.Name || monomer.label
    console.log('Added MonomerNaturalAnalogCode:', monomer.props.MonomerNaturalAnalogCode)
  }

  console.log('Current mode:', editor.mode?.constructor?.name)

  // Use the event to place monomer on canvas
  if (editor.events?.placeLibraryItemOnCanvas) {
    try {
      // Place at canvas position (200, 200)
      editor.events.placeLibraryItemOnCanvas.dispatch(monomer, { x: 200, y: 200 })
      console.log('Dispatched placeLibraryItemOnCanvas event')
    } catch (e) {
      console.error('Error dispatching event:', e)
    }
    
    // Check if entities were added - try multiple methods
    console.log('drawingEntitiesManager:', editor.drawingEntitiesManager)
    console.log('drawingEntitiesManager methods:', Object.keys(editor.drawingEntitiesManager || {}).slice(0, 20))
    
    const hasEntities = editor.drawingEntitiesManager?.hasDrawingEntities
    console.log('hasDrawingEntities:', hasEntities)
    console.log('Editor mode:', editor.mode)
    console.log('Is SequenceMode:', editor.mode?.constructor?.name)
    
    ElMessage.success(`已添加单体 ${monomer.label} 到画布`)
  } else {
    console.error('placeLibraryItemOnCanvas event not found')
    ElMessage.error('无法添加单体：事件未找到')
  }
}

function handleSelectMonomer(monomer: any) {
  console.log('Monomer selected:', monomer)
  editorStore.setSelectedMonomer(monomer)
  ElMessage.success(`已选择单体: ${monomer.label || monomer.name}`)
}

function onEditorInit(editor: any) {
  console.log('Editor initialized:', editor)
  // Expose editor globally for debugging
  ;(window as any).ketcherEditor = editor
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