/**
 * 内置预设共享的输入规整工具
 * 只做空值归一与输入收敛，数字 / 日期格式化本身复用 @cat-kit/core 原语
 */

import { date, isEmpty, type Dater } from '@cat-kit/core'

/**
 * 合并预设配置：覆盖项叠在默认值之上，显式传入 undefined 的字段不覆盖默认值
 * @param defaults 预设声明的默认配置（字段视为已解析的完整值）
 * @param override 调用方传入的覆盖配置（可只传部分字段）
 * @returns 解析后的完整配置，类型与 defaults 一致
 */
export function mergeConfig<D extends object>(defaults: D, override?: Partial<D>): D {
  const merged = { ...defaults }
  if (!override) return merged
  for (const key of Object.keys(override) as (keyof D)[]) {
    const val = override[key]
    if (val !== undefined) {
      merged[key] = val
    }
  }
  return merged
}

/**
 * 任意值转展示文本，空值（null / undefined）输出空串
 */
export function toText(value: unknown): string {
  return isEmpty(value) ? '' : String(value)
}

/**
 * 任意值收敛为有限数字
 * 空值、空白字符串与非有限数字（NaN / ±Infinity / 不可解析）返回 null，由调用方输出空串
 */
export function toFiniteNumber(value: unknown): number | null {
  if (isEmpty(value)) return null
  if (typeof value === 'string' && value.trim() === '') return null
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

/**
 * 任意值收敛为有效日期（复用 @cat-kit/core 的 date 原语）
 * 空值与非法日期（Invalid Date）返回 null，由调用方输出空串
 */
export function toDater(value: unknown): Dater | null {
  if (isEmpty(value)) return null
  const dater = date(value as number | string | Date)
  return Number.isNaN(dater.timestamp) ? null : dater
}
