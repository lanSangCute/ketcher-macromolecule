/**
 * Layout Mode Types
 */

export enum LayoutModeType {
  Flex = 'flex-layout-mode',
  Snake = 'snake-layout-mode',
  Sequence = 'sequence-layout-mode',
}

export type LayoutMode = LayoutModeType

export interface LayoutModeConstructor {
  new (): BaseMode
}

export interface ModesMap {
  [LayoutModeType.Flex]: typeof FlexMode
  [LayoutModeType.Snake]: typeof SnakeMode
  [LayoutModeType.Sequence]: typeof SequenceMode
}

// Forward declarations to avoid circular dependencies
export class BaseMode {
  modeName: LayoutMode
  previousMode: LayoutMode

  constructor(modeName: LayoutMode, previousMode: LayoutMode = LayoutModeType.Flex) {
    this.modeName = modeName
    this.previousMode = previousMode
  }

  initialize(needRemoveSelection = true, _isUndo = false, _needReArrangeChains = false): any {
    throw new Error('Method not implemented')
  }

  onKeyDown(event: KeyboardEvent): Promise<void> {
    throw new Error('Method not implemented')
  }

  getNewNodePosition(): any {
    throw new Error('Method not implemented')
  }

  applyAdditionalPasteOperations(_drawingEntitiesManager: any): any {
    throw new Error('Method not implemented')
  }

  isPasteAllowedByMode(_drawingEntitiesManager: any): boolean {
    throw new Error('Method not implemented')
  }

  isPasteAvailable(_drawingEntitiesManager: any): boolean {
    throw new Error('Method not implemented')
  }

  scrollForView(): void {
    throw new Error('Method not implemented')
  }

  onCopy(_event?: ClipboardEvent): void {
    throw new Error('Method not implemented')
  }

  onCut(_event?: ClipboardEvent): void {
    throw new Error('Method not implemented')
  }

  async onPaste(_event?: ClipboardEvent): Promise<void> {
    throw new Error('Method not implemented')
  }

  destroy(): void {
    // intentional no-op
  }
}

export class FlexMode extends BaseMode {
  constructor(previousMode?: LayoutMode) {
    super(LayoutModeType.Flex, previousMode)
  }
}

export class SnakeMode extends BaseMode {
  constructor(previousMode?: LayoutMode) {
    super(LayoutModeType.Snake, previousMode)
  }
}

export class SequenceMode extends BaseMode {
  constructor(previousMode?: LayoutMode) {
    super(LayoutModeType.Sequence, previousMode)
  }
}
