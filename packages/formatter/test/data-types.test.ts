import { builtinDataTypes } from '@cat-kit/formatter'
import { describe, it, expect } from 'vitest'

describe('内置数据类型字典：四类默认转换', () => {
  describe('string', () => {
    it('默认转换输出文本本身', () => {
      expect(builtinDataTypes.string.defaultTransform('hello')).toBe('hello')
      expect(builtinDataTypes.string.defaultTransform(123)).toBe('123')
    })

    it('null / undefined 输出空串', () => {
      expect(builtinDataTypes.string.defaultTransform(null)).toBe('')
      expect(builtinDataTypes.string.defaultTransform(undefined)).toBe('')
    })

    it('label 为中文、预设列表静态声明', () => {
      expect(builtinDataTypes.string.label).toBe('文本')
      expect(builtinDataTypes.string.presets).toEqual(['text', 'image', 'link', 'tags'])
    })
  })

  describe('number', () => {
    it('默认转换按数字格式（千分位 + 两位小数）', () => {
      expect(builtinDataTypes.number.defaultTransform(1234.5)).toBe('1,234.50')
      expect(builtinDataTypes.number.defaultTransform(-1234567.89)).toBe('-1,234,567.89')
    })

    it('null / undefined 与非有限数字输出空串', () => {
      expect(builtinDataTypes.number.defaultTransform(null)).toBe('')
      expect(builtinDataTypes.number.defaultTransform(undefined)).toBe('')
      expect(builtinDataTypes.number.defaultTransform(NaN)).toBe('')
      expect(builtinDataTypes.number.defaultTransform(Infinity)).toBe('')
    })

    it('label 为中文、预设列表静态声明', () => {
      expect(builtinDataTypes.number.label).toBe('数字')
      expect(builtinDataTypes.number.presets).toEqual(['number', 'currency', 'percent'])
    })
  })

  describe('date', () => {
    it('默认转换按日期格式 yyyy-MM-dd', () => {
      expect(builtinDataTypes.date.defaultTransform(new Date(2024, 2, 15))).toBe('2024-03-15')
      expect(
        builtinDataTypes.date.defaultTransform(new Date(2024, 2, 15, 10, 30, 5).getTime())
      ).toBe('2024-03-15')
    })

    it('null / undefined 与非法日期输出空串', () => {
      expect(builtinDataTypes.date.defaultTransform(null)).toBe('')
      expect(builtinDataTypes.date.defaultTransform(undefined)).toBe('')
      expect(builtinDataTypes.date.defaultTransform(new Date('not-a-date'))).toBe('')
      expect(builtinDataTypes.date.defaultTransform('invalid')).toBe('')
    })

    it('label 为中文、预设列表静态声明', () => {
      expect(builtinDataTypes.date.label).toBe('日期')
      expect(builtinDataTypes.date.presets).toEqual(['date', 'datetime'])
    })
  })

  describe('boolean', () => {
    it('默认转换输出「是」/「否」', () => {
      expect(builtinDataTypes.boolean.defaultTransform(true)).toBe('是')
      expect(builtinDataTypes.boolean.defaultTransform(false)).toBe('否')
    })

    it('null / undefined 输出空串', () => {
      expect(builtinDataTypes.boolean.defaultTransform(null)).toBe('')
      expect(builtinDataTypes.boolean.defaultTransform(undefined)).toBe('')
    })

    it('label 为中文、预设列表为空（无预设）', () => {
      expect(builtinDataTypes.boolean.label).toBe('布尔值')
      expect(builtinDataTypes.boolean.presets).toEqual([])
    })
  })
})
