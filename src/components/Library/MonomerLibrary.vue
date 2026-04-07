<template>
  <div class="monomer-library">
    <!-- Search bar -->
    <div class="library-search">
      <el-input
        v-model="searchQuery"
        placeholder="搜索单体..."
        :prefix-icon="Search"
        clearable
        size="small"
      />
    </div>

    <!-- Category tabs -->
    <el-tabs v-model="activeCategory" class="library-tabs" @tab-change="handleCategoryChange">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane label="肽链" name="PEPTIDE" />
      <el-tab-pane label="RNA" name="RNA" />
      <el-tab-pane label="DNA" name="DNA" />
      <el-tab-pane label="化学" name="CHEM" />
    </el-tabs>

    <!-- Monomer list -->
    <div class="library-content">
      <el-scrollbar height="100%">
        <div class="monomer-grid">
          <MonomerCard
            v-for="monomer in filteredMonomers"
            :key="monomer.id"
            :monomer="monomer"
            :ref="(el) => setMonomerRef(el as any, monomer)"
            :data-monomer-id="monomer.id"
            @dragstart="(e) => handleCardDragStart(e, monomer)"
          />
        </div>
      </el-scrollbar>
    </div>

    <!-- RNA Presets section -->
    <div v-if="activeCategory === 'RNA' || activeCategory === 'all'" class="presets-section">
      <div class="section-header">
        <span>RNA 预设</span>
      </div>
      <div class="preset-grid">
        <PresetCard
          v-for="preset in rnaPresets"
          :key="preset.name"
          :preset="preset"
          @click="$emit('select-preset', preset)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { select, drag, type D3DragEvent } from 'd3'
import { MonomerClass } from '@/types'
import type { MonomerItem, RNAPreset } from '@/types'
import MonomerCard from './MonomerCard.vue'
import PresetCard from './PresetCard.vue'

interface Props {
  filter?: {
    search: string
    class: MonomerClass | 'all'
  }
}

const props = withDefaults(defineProps<Props>(), {
  filter: () => ({ search: '', class: 'all' }),
})

defineEmits<{
  'select-monomer': [monomer: MonomerItem]
  'select-preset': [preset: RNAPreset]
}>()

const searchQuery = ref(props.filter.search)
const activeCategory = ref<string>(props.filter.class)
const monomerRefs = new Map<string, any>()

// Placeholder data
const placeholderMonomers = ref<MonomerItem[]>([
  { id: 'ALA', props: { MonomerName: 'Alanine', MonomerClass: MonomerClass.PEPTIDE, aliasHELM: 'A', naturalAnalogShort: 'A' } },
  { id: 'GLY', props: { MonomerName: 'Glycine', MonomerClass: MonomerClass.PEPTIDE, aliasHELM: 'G', naturalAnalogShort: 'G' } },
  { id: 'VAL', props: { MonomerName: 'Valine', MonomerClass: MonomerClass.PEPTIDE, aliasHELM: 'V', naturalAnalogShort: 'V' } },
  { id: 'A', props: { MonomerName: 'Adenosine', MonomerClass: MonomerClass.RNA, aliasHELM: 'A', naturalAnalogShort: 'A' } },
  { id: 'U', props: { MonomerName: 'Uridine', MonomerClass: MonomerClass.RNA, aliasHELM: 'U', naturalAnalogShort: 'U' } },
  { id: 'G', props: { MonomerName: 'Guanosine', MonomerClass: MonomerClass.RNA, aliasHELM: 'G', naturalAnalogShort: 'G' } },
  { id: 'C', props: { MonomerName: 'Cytidine', MonomerClass: MonomerClass.RNA, aliasHELM: 'C', naturalAnalogShort: 'C' } },
])

const rnaPresets = ref<RNAPreset[]>([
  { name: 'A', sugar: 'R', base: 'A' },
  { name: 'U', sugar: 'R', base: 'U' },
  { name: 'G', sugar: 'R', base: 'G' },
  { name: 'C', sugar: 'R', base: 'C' },
])

const filteredMonomers = computed(() => {
  let result = placeholderMonomers.value

  if (activeCategory.value !== 'all') {
    result = result.filter(m => m.props.MonomerClass === activeCategory.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(m =>
      m.props.MonomerName.toLowerCase().includes(query) ||
      m.props.aliasHELM?.toLowerCase().includes(query) ||
      m.props.naturalAnalogShort?.toLowerCase().includes(query)
    )
  }

  return result
})

function handleCategoryChange(category: string) {
  activeCategory.value = category
}

function handleCardDragStart(event: DragEvent, monomer: MonomerItem) {
  // Set drag data
  if (event.dataTransfer) {
    event.dataTransfer.setData('monomer', JSON.stringify(monomer))
    event.dataTransfer.effectAllowed = 'copy'
  }
  
  // Also set up D3 drag state for visual feedback
  const editor = (window as any).ketcherEditor
  if (editor) {
    editor.isLibraryItemDragCancelled = 
      editor.mode?.modeName === 'sequence-layout-mode'
  }
}

// Setup D3 drag for each monomer
function setMonomerRef(el: any, monomer: MonomerItem) {
  if (el) {
    monomerRefs.set(monomer.id, el)
    
    // Wait for DOM to be ready then setup D3 drag
    nextTick(() => {
      setupDragBehavior(el.$el || el, monomer)
    })
  }
}

function setupDragBehavior(el: HTMLElement, monomer: MonomerItem) {
  const element = select(el)
  
  const dragBehavior = drag<HTMLElement, unknown>()
    .on('start', (event: D3DragEvent<HTMLElement, unknown, unknown>) => {
      // Check sequence layout mode - cancel drag in that mode
      const editor = (window as any).ketcherEditor
      if (editor) {
        editor.isLibraryItemDragCancelled = 
          editor.mode?.modeName === 'sequence-layout-mode'
      }
      document.body.style.cursor = 'grabbing'
    })
    .on('drag', (event: D3DragEvent<HTMLElement, unknown, unknown>) => {
      const editor = (window as any).ketcherEditor
      if (editor && !editor.isLibraryItemDragCancelled) {
        const { clientX: x, clientY: y } = event.sourceEvent
        const rect = editor.ketcherRootElementBoundingClientRect
        
        // Dispatch drag state event
        editor.events?.setLibraryItemDragState?.dispatch({
          item: monomer,
          position: {
            x: x - (rect?.left || 0),
            y: y - (rect?.top || 0),
          },
        })
      }
    })
    .on('end', (event: D3DragEvent<HTMLElement, unknown, unknown>) => {
      const editor = (window as any).ketcherEditor
      if (editor && !editor.isLibraryItemDragCancelled) {
        const { clientX: x, clientY: y } = event.sourceEvent
        
        // Get canvas wrapper bounding rect from ZoomTool
        const zoomTool = editor.zoomTool
        if (zoomTool?.canvasWrapper) {
          const canvasWrapperNode = zoomTool.canvasWrapper.node() as HTMLElement
          const canvasRect = canvasWrapperNode?.getBoundingClientRect()
          
          if (canvasRect) {
            const { top, left, right, bottom } = canvasRect
            const transform = zoomTool.zoomTransform
            
            // Calculate adjusted coordinates (account for zoom and offset)
            const adjustedX = x - left + transform.k * 15
            const adjustedY = y - top + transform.k * 15
            
            // Convert to canvas coordinates
            const [scaledX, scaledY] = transform.invert([adjustedX, adjustedY])
            
            // Check if mouse is within canvas bounds
            const mouseWithinCanvas = 
              x >= left && x <= right && y >= top && y <= bottom
            
            if (mouseWithinCanvas) {
              // Place monomer on canvas
              editor.events?.placeLibraryItemOnCanvas?.dispatch(monomer, {
                x: scaledX,
                y: scaledY,
              })
              console.log('✅ Monomer placed at:', { x: scaledX, y: scaledY })
            }
          }
        }
        
        // Clear drag state
        editor.events?.setLibraryItemDragState?.dispatch(null)
        editor.isLibraryItemDragCancelled = false
      }
      
      document.body.style.cursor = ''
    })

  element.call(dragBehavior)
}

// Setup drag when component mounts
onMounted(() => {
  nextTick(() => {
    // Setup drag for all existing monomers
    filteredMonomers.value.forEach(monomer => {
      const el = monomerRefs.get(monomer.id)
      if (el) {
        setupDragBehavior(el.$el || el, monomer)
      }
    })
  })
})
</script>

<style scoped>
.monomer-library {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
}

.library-search {
  padding: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.library-tabs {
  padding: 0 12px;
}

.library-content {
  flex: 1;
  overflow: hidden;
}

.monomer-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 12px;
}

.presets-section {
  padding: 12px;
  border-top: 1px solid #e4e7ed;
}

.section-header {
  font-size: 12px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 8px;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}
</style>