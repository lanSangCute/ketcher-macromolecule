import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useEditorStore } from '@/stores/editorStore'
import { EditorType, ToolName, LayoutModeType } from '@/types'

describe('editorStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default state', () => {
    const store = useEditorStore()
    
    expect(store.ketcherId).toBe('')
    expect(store.isReady).toBeNull()
    expect(store.activeTool).toBe(ToolName.selectRectangle)
    expect(store.editor).toBeNull()
    expect(store.editorType).toBe(EditorType.Macromolecules)
    expect(store.editorLayoutMode).toBeUndefined()
    expect(store.isHandToolSelected).toBe(false)
    expect(store.zoomLevel).toBe(1)
  })

  it('should compute isMacromoleculesMode correctly', () => {
    const store = useEditorStore()
    store.setEditorType(EditorType.Macromolecules)
    expect(store.isMacromoleculesMode).toBe(true)
    
    store.setEditorType(EditorType.Micromolecules)
    expect(store.isMacromoleculesMode).toBe(false)
  })

  it('should set ketcherId', () => {
    const store = useEditorStore()
    const testId = 'test-ketcher-123'
    
    store.initKetcherId(testId)
    expect(store.ketcherId).toBe(testId)
  })

  it('should set ready state', () => {
    const store = useEditorStore()
    
    store.setReady(true)
    expect(store.isReady).toBe(true)
    
    store.setReady(false)
    expect(store.isReady).toBe(false)
  })

  it('should select tool', () => {
    const store = useEditorStore()
    
    store.selectTool(ToolName.bondSingle)
    expect(store.activeTool).toBe(ToolName.bondSingle)
    expect(store.isHandToolSelected).toBe(false)
    
    store.selectTool(ToolName.hand)
    expect(store.activeTool).toBe(ToolName.hand)
    expect(store.isHandToolSelected).toBe(true)
  })

  it('should set and destroy editor', () => {
    const store = useEditorStore()
    const mockEditor = { id: 'test-editor', destroy: () => {} } as any
    
    store.setEditor(mockEditor)
    expect(store.editor).toEqual(mockEditor)
    
    store.destroyEditor()
    expect(store.editor).toBeNull()
  })

  it('should set layout mode', () => {
    const store = useEditorStore()
    
    store.setLayoutMode(LayoutModeType.Flex)
    expect(store.editorLayoutMode).toBe(LayoutModeType.Flex)
    
    store.setLayoutMode(LayoutModeType.Snake)
    expect(store.editorLayoutMode).toBe(LayoutModeType.Snake)
    
    store.setLayoutMode(LayoutModeType.Sequence)
    expect(store.editorLayoutMode).toBe(LayoutModeType.Sequence)
  })

  it('should update zoom level', () => {
    const store = useEditorStore()
    
    store.zoomIn()
    expect(store.zoomLevel).toBeGreaterThan(1)
    
    const previousZoom = store.zoomLevel
    store.zoomOut()
    expect(store.zoomLevel).toBeLessThan(previousZoom)
  })

  it('should set zoom level with bounds', () => {
    const store = useEditorStore()
    
    store.setZoomLevel(0.1)
    expect(store.zoomLevel).toBeGreaterThanOrEqual(0.2)
    
    store.setZoomLevel(5.0)
    expect(store.zoomLevel).toBeLessThanOrEqual(4.0)
    
    store.setZoomLevel(1.5)
    expect(store.zoomLevel).toBe(1.5)
  })

  it('should reset zoom to 1', () => {
    const store = useEditorStore()
    store.setZoomLevel(2.5)
    
    store.resetZoom()
    expect(store.zoomLevel).toBe(1)
  })
})
