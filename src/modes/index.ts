/**
 * Layout Modes - Export all mode classes and types
 */

export { LayoutModeType } from './types'
export type { LayoutMode, LayoutModeConstructor, ModesMap } from './types'
export { BaseMode } from './BaseMode'
export { FlexMode } from './FlexMode'
export { SnakeMode } from './SnakeMode'
export { SequenceMode } from './SequenceMode'

// Mode mapping
import { LayoutModeType } from './types'
import { FlexMode } from './FlexMode'
import { SnakeMode } from './SnakeMode'
import { SequenceMode } from './SequenceMode'

export const modesMap = {
  [LayoutModeType.Flex]: FlexMode,
  [LayoutModeType.Snake]: SnakeMode,
  [LayoutModeType.Sequence]: SequenceMode,
}

export const DEFAULT_LAYOUT_MODE = LayoutModeType.Flex
