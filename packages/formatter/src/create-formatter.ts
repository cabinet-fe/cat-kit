/**
 * createFormatter 工厂与默认实例
 * 基于静态字典生成选项查询与转换入口；三类扩展（自定义预设、自定义数据类型、label 覆盖）
 * 合并字典生成新的不可变字典并返回新实例，不修改原实例字典
 */

import { builtinDataTypes } from './dictionary/data-types'
import { builtinPresets } from './dictionary/presets'
import type { DataTypeEntry, DataTypeId, PresetConfig, PresetEntry, PresetId } from './types'

/** 数据类型字典：key 为数据类型 id，允许只声明部分 id；实例持有的字典不可变，扩展时整体替换 */
export type DataTypeDictionary = Readonly<Partial<Record<DataTypeId, DataTypeEntry>>>

/** 预设字典：key 为预设 id，允许只声明部分 id；实例持有的字典不可变，扩展时整体替换 */
export type PresetDictionary = Readonly<Partial<Record<PresetId, PresetEntry>>>

/** label 覆盖表：按字典 id 映射到新 label，可换任意语言实现国际化 */
export type LabelMap<K extends string> = Readonly<Partial<Record<K, string>>>

/** label 覆盖映射：按字典 id 覆盖条目的默认中文 label */
export interface LabelOverrides {
  /** 覆盖预设 label，key 为预设 id */
  presets?: LabelMap<PresetId>
  /** 覆盖数据类型 label，key 为数据类型 id */
  dataTypes?: LabelMap<DataTypeId>
}

/** 工厂与扩展共用的注入参数：创建实例与 extend 均可注入三类扩展 */
export interface FormatterOptions {
  /** 注入自定义预设（如 reviewStatus 业务预设），同 id 覆盖内置条目 */
  presets?: PresetDictionary
  /** 注入自定义数据类型，同 id 覆盖内置条目 */
  dataTypes?: DataTypeDictionary
  /** 按 id 覆盖 label（默认中文，可换任意语言） */
  labels?: LabelOverrides
}

/** 预设选项：按数据类型查询返回的条目，供选择器组件直接消费 */
export interface PresetOption {
  /** 预设 id */
  value: PresetId
  /** 预设 label（已应用覆盖），直接展示 */
  label: string
  /** 预设默认配置参数，组件可据此渲染配置表单 */
  config: PresetConfig
}

/** 格式化实例：字典的查询与转换入口，字典不可变，扩展经 extend 返回新实例 */
export interface Formatter {
  /** 合并后的数据类型字典（不可变） */
  readonly dataTypes: DataTypeDictionary
  /** 合并后的预设字典（不可变） */
  readonly presets: PresetDictionary
  /**
   * 按数据类型返回可配置的预设选项列表（含 label）
   * 类型条目静态声明预设列表，本查询为字典直查，不做对全量预设字典的循环过滤 / 遍历查找
   */
  getPresetOptions(dataType: DataTypeId): PresetOption[]
  /**
   * 按预设 + 配置转换值：纯文本预设返回 string，渲染型预设返回结构化对象
   * @param config 覆盖预设默认配置的部分字段
   */
  format(
    presetId: PresetId,
    value: unknown,
    config?: PresetConfig
  ): string | Record<string, unknown>
  /**
   * 三类扩展（自定义预设 / 自定义数据类型 / label 覆盖）：合并字典生成新的不可变字典并返回新实例
   * 不修改本实例字典，扩展前后两个实例互不影响
   */
  extend(options: FormatterOptions): Formatter
}

/** 实例持有的合并字典与已累积的 label 覆盖（extend 时逐层合并） */
interface DictionaryState {
  dataTypes: DataTypeDictionary
  presets: PresetDictionary
  dataTypeLabels: LabelMap<DataTypeId>
  presetLabels: LabelMap<PresetId>
}

/**
 * 应用 label 覆盖：命中覆盖 id 的条目克隆并替换 label，其余条目原样共享引用（不整体克隆字典）
 * @param dictionary 已合并完成的字典
 * @param overrides 按 id 给出的新 label，未命中的 id 忽略（可先声明覆盖、后扩展对应条目）
 */
function applyLabelOverrides<E extends { label: string }>(
  dictionary: Readonly<Partial<Record<string, E>>>,
  overrides: Readonly<Partial<Record<string, string>>>
): Record<string, E> {
  const overridden: Record<string, E> = {}
  for (const id of Object.keys(dictionary)) {
    const entry = dictionary[id]
    if (!entry) continue
    const label = overrides[id]
    overridden[id] = label === undefined ? entry : { ...entry, label }
  }
  return overridden
}

/** 合并字典并冻结，生成携带查询 / 转换入口的实例 */
function buildFormatter(base: DictionaryState, options?: FormatterOptions): Formatter {
  const dataTypeLabels = { ...base.dataTypeLabels, ...options?.labels?.dataTypes }
  const presetLabels = { ...base.presetLabels, ...options?.labels?.presets }
  const dataTypes: DataTypeDictionary = Object.freeze(
    applyLabelOverrides({ ...base.dataTypes, ...options?.dataTypes }, dataTypeLabels)
  )
  const presets: PresetDictionary = Object.freeze(
    applyLabelOverrides({ ...base.presets, ...options?.presets }, presetLabels)
  )
  const state: DictionaryState = { dataTypes, presets, dataTypeLabels, presetLabels }
  return {
    dataTypes,
    presets,
    getPresetOptions(dataType) {
      const typeEntry = dataTypes[dataType]
      if (!typeEntry) throw new Error(`未注册的数据类型：${String(dataType)}`)
      return typeEntry.presets.map((presetId) => {
        const preset = presets[presetId]
        if (!preset) {
          throw new Error(`数据类型「${String(dataType)}」声明了未注册的预设：${String(presetId)}`)
        }
        return { value: presetId, label: preset.label, config: preset.config }
      })
    },
    format(presetId, value, config) {
      const preset = presets[presetId]
      if (!preset) throw new Error(`未注册的预设：${String(presetId)}`)
      return preset.transform(value, config)
    },
    extend(extendOptions) {
      return buildFormatter(state, extendOptions)
    }
  }
}

/**
 * 格式化工厂：基于内置字典生成实例，可选注入三类扩展
 *
 * @example
 * ```ts
 * const fmt = createFormatter()
 * fmt.getPresetOptions('number') // [{ value: 'number', label: '数字' }, { value: 'currency', label: '货币' }, ...]
 * fmt.format('currency', 1234.5) // '¥1,234.50'
 * ```
 */
export function createFormatter(options?: FormatterOptions): Formatter {
  return buildFormatter(
    { dataTypes: builtinDataTypes, presets: builtinPresets, dataTypeLabels: {}, presetLabels: {} },
    options
  )
}

/** 默认实例：无参 createFormatter() 生成，开箱即用，行为与无参 createFormatter() 一致 */
const formatter = createFormatter()

export default formatter
