/**
 * @cat-kit/formatter
 * 无头、零 UI、跨框架的数据格式化库：静态字典（数据类型 / 预设）+ createFormatter 工厂
 */

export type {
  BuiltinDataTypeId,
  DataTypeId,
  BuiltinPresetId,
  PresetId,
  PresetConfig,
  DataTypeEntry,
  PresetEntry
} from './types'

export { builtinDataTypes } from './dictionary/data-types'
export { builtinPresets } from './dictionary/presets'
export type {
  BuiltinPresets,
  TextPresetConfig,
  TagsPresetConfig,
  NumberPresetConfig,
  PercentPresetConfig,
  DatePresetConfig,
  ImagePresetConfig,
  ImagePresetResult,
  LinkPresetConfig,
  LinkPresetResult
} from './dictionary/presets'
export { createFormatter, default as formatter } from './create-formatter'
export type {
  DataTypeDictionary,
  PresetDictionary,
  LabelOverrides,
  FormatterOptions,
  PresetOption,
  Formatter
} from './create-formatter'
