/**
 * 渲染域内置预设：image / link
 * 返回结构化对象，由下游自行渲染；全程不产出 VNode / DOM / 任何框架渲染产物
 */

import type { PresetEntry } from '../../types'
import { mergeConfig, toText } from './shared'

/**
 * 图片预设转换结果
 * 用 type 别名而非 interface：别名带隐式索引签名，可并入 Record<string, unknown> 形态的合并字典
 */
export type ImagePresetResult = {
  /** 图片地址，空值输出空串 */
  src: string
  /** 渲染尺寸（像素，正方形边长） */
  size: number
}

/** 链接预设转换结果（同上，type 别名以并入合并字典） */
export type LinkPresetResult = {
  /** 链接地址，空值输出空串 */
  href: string
  /** 显示文本，未配置时展示地址本身 */
  text: string
}

/** 图片预设配置 */
export interface ImagePresetConfig {
  /** 渲染尺寸（像素），默认 40 */
  size?: number
}

/** 链接预设配置 */
export interface LinkPresetConfig {
  /** 显示文本，覆盖默认的地址展示 */
  text?: string
}

/** 图片预设默认配置 */
const IMAGE_DEFAULTS = { size: 40 }

/** 链接预设默认配置（展示地址本身） */
const LINK_DEFAULTS: LinkPresetConfig = {}

/** 图片预设 */
export const imagePreset: PresetEntry<ImagePresetConfig, ImagePresetResult> = {
  label: '图片',
  config: IMAGE_DEFAULTS,
  transform(value, override) {
    const { size } = mergeConfig(IMAGE_DEFAULTS, override)
    return { src: toText(value), size }
  }
}

/** 链接预设 */
export const linkPreset: PresetEntry<LinkPresetConfig, LinkPresetResult> = {
  label: '链接',
  config: LINK_DEFAULTS,
  transform(value, override) {
    const { text } = mergeConfig(LINK_DEFAULTS, override)
    const href = toText(value)
    return { href, text: text ?? href }
  }
}
