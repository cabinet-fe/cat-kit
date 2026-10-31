/**
 * 内置数据类型字典
 * 4 个数据类型：string / number / date / boolean；预设列表静态声明，按类型查预设为字典直查
 * 默认转换委托对应内置预设（number 按数字格式、date 按日期格式）；boolean 的是/否即该类型的默认转换（无预设）
 */

import { isEmpty } from '@cat-kit/core'

import type { BuiltinDataTypeId, DataTypeEntry } from '../types'
import { builtinPresets } from './presets'

/** 内置数据类型字典（静态声明，扩展时合并生成新字典，不修改本字典） */
export const builtinDataTypes: Record<BuiltinDataTypeId, DataTypeEntry> = {
  string: {
    label: '文本',
    presets: ['text', 'image', 'link', 'tags'],
    defaultTransform: builtinPresets.text.transform
  },
  number: {
    label: '数字',
    presets: ['number', 'currency', 'percent'],
    defaultTransform: builtinPresets.number.transform
  },
  date: {
    label: '日期',
    presets: ['date', 'datetime'],
    defaultTransform: builtinPresets.date.transform
  },
  boolean: {
    label: '布尔值',
    presets: [],
    defaultTransform: (value) => (isEmpty(value) ? '' : value ? '是' : '否')
  }
}
