/**
 * 文本域内置预设：text / tags
 * 纯文本转换，返回 string
 */

import type { PresetEntry } from '../../types'
import { mergeConfig, toText } from './shared'

/** 文本预设配置 */
export interface TextPresetConfig {
  /** 最大展示长度，超出截断；不配置则不截断 */
  maxLength?: number
}

/** 标签预设配置 */
export interface TagsPresetConfig {
  /** 标签拼接分隔符，默认中文顿号 */
  separator?: string
}

/** 文本预设默认配置（不截断） */
const TEXT_DEFAULTS: TextPresetConfig = {}

/** 标签预设默认配置 */
const TAGS_DEFAULTS = { separator: '、' }

/** 文本预设 */
export const textPreset: PresetEntry<TextPresetConfig, string> = {
  label: '文本',
  config: TEXT_DEFAULTS,
  transform(value, override) {
    const text = toText(value)
    const { maxLength } = mergeConfig(TEXT_DEFAULTS, override)
    return maxLength !== undefined && maxLength > 0 && text.length > maxLength
      ? text.slice(0, maxLength)
      : text
  }
}

/** 标签预设（入值为字符串数组；单个非数组值视为一个标签） */
export const tagsPreset: PresetEntry<TagsPresetConfig, string> = {
  label: '标签',
  config: TAGS_DEFAULTS,
  transform(value, override) {
    const { separator } = mergeConfig(TAGS_DEFAULTS, override)
    const items = Array.isArray(value) ? value : [value]
    return items
      .map((item) => toText(item))
      .filter(Boolean)
      .join(separator)
  }
}
