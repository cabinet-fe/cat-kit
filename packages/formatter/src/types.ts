/**
 * 静态字典的类型层
 * 数据类型与格式化预设均为字典条目，此处定义条目形状与预设配置参数
 */

/** 内置数据类型 id */
export type BuiltinDataTypeId = 'string' | 'number' | 'date' | 'boolean'

/**
 * 数据类型 id：内置或自定义
 * 交叉 `string & {}` 保留内置字面量的补全提示，同时允许宿主扩展任意 id
 */
export type DataTypeId = BuiltinDataTypeId | (string & {})

/** 内置预设 id */
export type BuiltinPresetId =
  | 'text'
  | 'number'
  | 'currency'
  | 'percent'
  | 'date'
  | 'datetime'
  | 'image'
  | 'link'
  | 'tags'

/** 预设 id：内置或自定义 */
export type PresetId = BuiltinPresetId | (string & {})

/**
 * 预设配置参数
 * 全部可选；各预设声明自己支持的字段并给出默认值，未声明的字段忽略
 */
export interface PresetConfig {
  /** 小数精度（小数位数），number / currency / percent 预设使用 */
  precision?: number
  /** 格式模式，如日期 'YYYY-MM-DD'，date / datetime 预设使用 */
  pattern?: string
  /** 转换结果前缀，如货币符号 */
  prefix?: string
  /** 转换结果后缀，如单位 */
  suffix?: string
  /** 最大展示长度，超出截断，text 预设使用 */
  maxLength?: number
  /** 分隔符：数字千分位或 tags 拼接分隔 */
  separator?: string
  /** 渲染尺寸（像素），image 预设使用 */
  size?: number
  /** 显示文本，link 预设用于覆盖链接的展示文案 */
  text?: string
}

/**
 * 数据类型条目：静态字典中一种数据类型的描述
 */
export interface DataTypeEntry {
  /** 类型 label（默认中文），供选择器直接展示 */
  label: string
  /** 该类型可用的预设 id 列表，静态声明；按类型查预设为字典直查，不做运行时过滤 */
  presets: readonly PresetId[]
  /** 默认转换：未选预设时把值转为展示文本，null / undefined 输出空串 */
  defaultTransform: (value: unknown) => string
}

/**
 * 预设条目：静态字典中一种格式化预设的描述
 * @typeParam C 该预设的配置参数类型
 * @typeParam R 转换结果类型：纯文本预设为 string，渲染型预设为结构化对象
 */
export interface PresetEntry<
  C extends PresetConfig = PresetConfig,
  R = string | Record<string, unknown>
> {
  /** 预设 label（默认中文），供选项列表直接展示 */
  label: string
  /** 该预设的默认配置参数 */
  config: C
  /** 转换函数：把原始值转换为纯文本或结构化对象，config 为在该预设默认配置之上的覆盖 */
  transform: (value: unknown, config?: C) => R
}
