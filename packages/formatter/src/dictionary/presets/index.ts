/**
 * 内置格式化预设字典
 * 9 个通用预设：text / number / currency / percent / date / datetime / image / link / tags
 */

import type { PresetEntry } from '../../types'
import { datePreset, datetimePreset, type DatePresetConfig } from './date'
import {
  currencyPreset,
  numberPreset,
  percentPreset,
  type NumberPresetConfig,
  type PercentPresetConfig
} from './number'
import {
  imagePreset,
  linkPreset,
  type ImagePresetConfig,
  type ImagePresetResult,
  type LinkPresetConfig,
  type LinkPresetResult
} from './render'
import { tagsPreset, textPreset, type TagsPresetConfig, type TextPresetConfig } from './text'

export type {
  DatePresetConfig,
  ImagePresetConfig,
  ImagePresetResult,
  LinkPresetConfig,
  LinkPresetResult,
  NumberPresetConfig,
  PercentPresetConfig,
  TagsPresetConfig,
  TextPresetConfig
}

/**
 * 内置预设字典：key 为预设 id，value 为对应预设条目
 * 用 type 别名而非 interface：别名带隐式索引签名，可赋给合并字典类型（interface 缺索引签名会被拒）
 */
export type BuiltinPresets = {
  /** 文本 */
  text: PresetEntry<TextPresetConfig, string>
  /** 数字 */
  number: PresetEntry<NumberPresetConfig, string>
  /** 货币 */
  currency: PresetEntry<NumberPresetConfig, string>
  /** 百分比 */
  percent: PresetEntry<PercentPresetConfig, string>
  /** 日期 */
  date: PresetEntry<DatePresetConfig, string>
  /** 日期时间 */
  datetime: PresetEntry<DatePresetConfig, string>
  /** 图片 */
  image: PresetEntry<ImagePresetConfig, ImagePresetResult>
  /** 链接 */
  link: PresetEntry<LinkPresetConfig, LinkPresetResult>
  /** 标签 */
  tags: PresetEntry<TagsPresetConfig, string>
}

/** 内置预设字典（静态声明，扩展时合并生成新字典，不修改本字典） */
export const builtinPresets: BuiltinPresets = {
  text: textPreset,
  number: numberPreset,
  currency: currencyPreset,
  percent: percentPreset,
  date: datePreset,
  datetime: datetimePreset,
  image: imagePreset,
  link: linkPreset,
  tags: tagsPreset
}
