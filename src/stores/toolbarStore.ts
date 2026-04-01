/**
 * Toolbar Store - Manages toolbar state
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ToolName } from '@/types'

export interface ToolbarButton {
  id: string
  name: string
  icon: string
  tooltip: string
  shortcut?: string
  disabled?: boolean
  hidden?: boolean
}

export const useToolbarStore = defineStore('toolbar', () => {
  // State
  const activeLeftTool = ref<ToolName>(ToolName.selectRectangle)
  const expandedDropdown = ref<string | null>(null)
  const hoveredButton = ref<string | null>(null)

  // Track enabled/disabled state for each button
  const disabledButtons = ref<Set<string>>(new Set())
  const hiddenButtons = ref<Set<string>>(new Set())

  // Getters
  const isToolActive = computed(() => (tool: ToolName) => activeLeftTool.value === tool)

  // Actions
  function setActiveTool(tool: ToolName) {
    activeLeftTool.value = tool
  }

  function toggleDropdown(id: string) {
    expandedDropdown.value = expandedDropdown.value === id ? null : id
  }

  function closeDropdown() {
    expandedDropdown.value = null
  }

  function setHoveredButton(id: string | null) {
    hoveredButton.value = id
  }

  function disableButton(id: string) {
    disabledButtons.value.add(id)
  }

  function enableButton(id: string) {
    disabledButtons.value.delete(id)
  }

  function hideButton(id: string) {
    hiddenButtons.value.add(id)
  }

  function showButton(id: string) {
    hiddenButtons.value.delete(id)
  }

  function isButtonDisabled(id: string): boolean {
    return disabledButtons.value.has(id)
  }

  function isButtonHidden(id: string): boolean {
    return hiddenButtons.value.has(id)
  }

  return {
    // State
    activeLeftTool,
    expandedDropdown,
    hoveredButton,
    disabledButtons,
    hiddenButtons,

    // Getters
    isToolActive,

    // Actions
    setActiveTool,
    toggleDropdown,
    closeDropdown,
    setHoveredButton,
    disableButton,
    enableButton,
    hideButton,
    showButton,
    isButtonDisabled,
    isButtonHidden,
  }
})