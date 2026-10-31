/**
 * 数字域内置预设：number / currency / percent
 * 格式化复用 @cat-kit/core 的数字链式原语 n / Num（fixed 即 toFixed，currency 即 formatCurrency）
 */

import { n } from '@cat-kit/core'

import type { PresetEntry } from '../../types'
import { mergeConfig, toFiniteNumber } from './shared'

/** 数字 / 货币预设配置 */
export interface NumberPresetConfig {
  /** 小数位数 */
  precision?: number
  /** 千分位分隔符，默认 ','；传空字符串表示不分隔 */
  separator?: string
  /** 结果前缀，如货币符号 */
  prefix?: string
  /** 结果后缀，如单位 */
  suffix?: string
}

/** 百分比预设配置 */
export interface PercentPresetConfig {
  /** 小数位数 */
  precision?: number
  /** 结果前缀 */
  prefix?: string
  /** 结果后缀，默认 '%' */
  suffix?: string
}

/** 数字预设默认配置 */
const NUMBER_DEFAULTS = { precision: 2, separator: ',', prefix: '', suffix: '' }

/** 货币预设默认配置 */
const CURRENCY_DEFAULTS = { precision: 2, separator: ',', prefix: '¥', suffix: '' }

/** 百分比预设默认配置 */
const PERCENT_DEFAULTS = { precision: 2, prefix: '', suffix: '%' }

/**
 * 千分位分组数字：core 的 CNY 货币格式化即「千分位分组 + 定精度」，
 * 复用它避免本包重新实现分组；分隔符差异通过替换分组符支持
 */
function formatGroupedNumber(num: number, config: Required<NumberPresetConfig>): string {
  const { precision, separator, prefix, suffix } = config
  const grouped = n(num).currency('CNY', { precision })
  return prefix + grouped.replace(/,/g, separator) + suffix
}

/** 数字预设 */
export const numberPreset: PresetEntry<NumberPresetConfig, string> = {
  label: '数字',
  config: NUMBER_DEFAULTS,
  transform(value, override) {
    const num = toFiniteNumber(value)
    if (num === null) return ''
    return formatGroupedNumber(num, mergeConfig(NUMBER_DEFAULTS, override))
  }
}

/** 货币预设 */
export const currencyPreset: PresetEntry<NumberPresetConfig, string> = {
  label: '货币',
  config: CURRENCY_DEFAULTS,
  transform(value, override) {
    const num = toFiniteNumber(value)
    if (num === null) return ''
    return formatGroupedNumber(num, mergeConfig(CURRENCY_DEFAULTS, override))
  }
}

/** 百分比预设（入值为比例，0.12 表示 12%） */
export const percentPreset: PresetEntry<PercentPresetConfig, string> = {
  label: '百分比',
  config: PERCENT_DEFAULTS,
  transform(value, override) {
    const num = toFiniteNumber(value)
    if (num === null) return ''
    const { precision, prefix, suffix } = mergeConfig(PERCENT_DEFAULTS, override)
    return prefix + n(num * 100).fixed(precision) + suffix
  }
}
