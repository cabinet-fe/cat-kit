/**
 * 日期域内置预设：date / datetime
 * 格式化复用 @cat-kit/core 的 date / Dater 原语，本包不重复实现日期格式化
 */

import type { PresetEntry } from '../../types'
import { mergeConfig, toDater } from './shared'

/** 日期类预设配置 */
export interface DatePresetConfig {
  /** 格式模式，占位符与 @cat-kit/core 的 Dater.format 一致（yyyy / MM / dd / HH / mm / ss） */
  pattern?: string
}

/** 日期预设默认配置 */
const DATE_DEFAULTS: DatePresetConfig = { pattern: 'yyyy-MM-dd' }

/** 日期时间预设默认配置 */
const DATETIME_DEFAULTS: DatePresetConfig = { pattern: 'yyyy-MM-dd HH:mm:ss' }

/** 按 Dater 格式化，空值与非法日期输出空串 */
function formatDate(value: unknown, config: DatePresetConfig): string {
  const dater = toDater(value)
  return dater ? dater.format(config.pattern) : ''
}

/** 日期预设 */
export const datePreset: PresetEntry<DatePresetConfig, string> = {
  label: '日期',
  config: DATE_DEFAULTS,
  transform(value, override) {
    return formatDate(value, mergeConfig(DATE_DEFAULTS, override))
  }
}

/** 日期时间预设 */
export const datetimePreset: PresetEntry<DatePresetConfig, string> = {
  label: '日期时间',
  config: DATETIME_DEFAULTS,
  transform(value, override) {
    return formatDate(value, mergeConfig(DATETIME_DEFAULTS, override))
  }
}
