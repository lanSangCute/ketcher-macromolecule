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
            draggable="true"
            @dragstart="handleDragStart($event, monomer)"
            @dragend="handleDragEnd"
            @click="$emit('select-monomer', monomer)"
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
import { ref, computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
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

function handleDragStart(event: DragEvent, monomer: MonomerItem) {
  if (event.dataTransfer) {
    event.dataTransfer.setData('monomer', JSON.stringify(monomer))
    event.dataTransfer.effectAllowed = 'copy'
  }
}

function handleDragEnd() {
  // Cleanup drag state
}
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
  border-top: 1px solid #e4e7ed;
  padding: 12px;
}

.section-header {
  font-weight: 600;
  margin-bottom: 8px;
  color: #606266;
}

.preset-grid {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>