import { formatter } from '@cat-kit/formatter'
import { describe, it, expect } from 'vitest'

/** 取 2024-03-15 10:30:05（本地时区构造，断言与时区无关） */
const mar15 = () => new Date(2024, 2, 15, 10, 30, 5)

describe('内置预设字典：九个预设转换', () => {
  describe('text 文本', () => {
    it('输出文本本身', () => {
      expect(formatter.format('text', 'hello')).toBe('hello')
      expect(formatter.format('text', 123)).toBe('123')
    })

    it('null / undefined 输出空串', () => {
      expect(formatter.format('text', null)).toBe('')
      expect(formatter.format('text', undefined)).toBe('')
    })

    it('maxLength 超出截断、未超出不截断', () => {
      expect(formatter.format('text', 'abcdef', { maxLength: 3 })).toBe('abc')
      expect(formatter.format('text', 'abc', { maxLength: 3 })).toBe('abc')
    })
  })

  describe('number 数字', () => {
    it('默认千分位 + 两位小数', () => {
      expect(formatter.format('number', 1234.5)).toBe('1,234.50')
      expect(formatter.format('number', -1234567.89)).toBe('-1,234,567.89')
      expect(formatter.format('number', '1234.5')).toBe('1,234.50')
    })

    it('配置覆盖 precision / separator / prefix / suffix', () => {
      expect(formatter.format('number', 123.456, { precision: 0 })).toBe('123')
      expect(formatter.format('number', 1234567, { separator: ' ' })).toBe('1 234 567.00')
      expect(formatter.format('number', 1234567, { separator: '' })).toBe('1234567.00')
      expect(formatter.format('number', 1, { prefix: '>', suffix: '元' })).toBe('>1.00元')
    })

    it('null / undefined 与非有限数字输出空串', () => {
      expect(formatter.format('number', null)).toBe('')
      expect(formatter.format('number', undefined)).toBe('')
      expect(formatter.format('number', NaN)).toBe('')
      expect(formatter.format('number', Infinity)).toBe('')
      expect(formatter.format('number', -Infinity)).toBe('')
      expect(formatter.format('number', 'abc')).toBe('')
      expect(formatter.format('number', '   ')).toBe('')
    })
  })

  describe('currency 货币', () => {
    it('默认 ¥ 前缀 + 千分位 + 两位小数', () => {
      expect(formatter.format('currency', 1234.5)).toBe('¥1,234.50')
      expect(formatter.format('currency', 0)).toBe('¥0.00')
    })

    it('配置覆盖 prefix 与 precision', () => {
      expect(formatter.format('currency', 1234.5, { prefix: '$' })).toBe('$1,234.50')
      expect(formatter.format('currency', 1234.5, { precision: 0 })).toBe('¥1,235')
    })

    it('null / undefined 与非有限数字输出空串', () => {
      expect(formatter.format('currency', null)).toBe('')
      expect(formatter.format('currency', undefined)).toBe('')
      expect(formatter.format('currency', NaN)).toBe('')
      expect(formatter.format('currency', Infinity)).toBe('')
    })
  })

  describe('percent 百分比', () => {
    it('入值为比例，默认乘 100 + 两位小数 + % 后缀', () => {
      expect(formatter.format('percent', 0.12)).toBe('12.00%')
      expect(formatter.format('percent', -0.1234)).toBe('-12.34%')
      expect(formatter.format('percent', 1)).toBe('100.00%')
    })

    it('配置覆盖 precision / prefix / suffix', () => {
      expect(formatter.format('percent', 0.1234, { precision: 0 })).toBe('12%')
      expect(formatter.format('percent', 0.12, { prefix: '+' })).toBe('+12.00%')
      expect(formatter.format('percent', 0.12, { suffix: '' })).toBe('12.00')
    })

    it('null / undefined 与非有限数字输出空串', () => {
      expect(formatter.format('percent', null)).toBe('')
      expect(formatter.format('percent', undefined)).toBe('')
      expect(formatter.format('percent', NaN)).toBe('')
      expect(formatter.format('percent', Infinity)).toBe('')
    })
  })

  describe('date 日期', () => {
    it('默认 yyyy-MM-dd，接受 Date / 时间戳 / 日期时间字符串', () => {
      expect(formatter.format('date', mar15())).toBe('2024-03-15')
      expect(formatter.format('date', mar15().getTime())).toBe('2024-03-15')
      expect(formatter.format('date', '2024-03-15T10:30:05')).toBe('2024-03-15')
    })

    it('pattern 覆盖默认模式', () => {
      expect(formatter.format('date', mar15(), { pattern: 'yyyy/MM' })).toBe('2024/03')
      expect(formatter.format('date', mar15(), { pattern: 'MM-dd' })).toBe('03-15')
    })

    it('null / undefined 与非法日期输出空串', () => {
      expect(formatter.format('date', null)).toBe('')
      expect(formatter.format('date', undefined)).toBe('')
      expect(formatter.format('date', new Date('not-a-date'))).toBe('')
      expect(formatter.format('date', 'invalid')).toBe('')
    })
  })

  describe('datetime 日期时间', () => {
    it('默认 yyyy-MM-dd HH:mm:ss', () => {
      expect(formatter.format('datetime', mar15())).toBe('2024-03-15 10:30:05')
      expect(formatter.format('datetime', mar15().getTime())).toBe('2024-03-15 10:30:05')
    })

    it('pattern 覆盖默认模式', () => {
      expect(formatter.format('datetime', mar15(), { pattern: 'yyyy-MM-dd HH:mm' })).toBe(
        '2024-03-15 10:30'
      )
    })

    it('null / undefined 与非法日期输出空串', () => {
      expect(formatter.format('datetime', null)).toBe('')
      expect(formatter.format('datetime', undefined)).toBe('')
      expect(formatter.format('datetime', new Date('not-a-date'))).toBe('')
    })
  })

  describe('image 图片', () => {
    it('返回 { src, size }，默认 size 40', () => {
      expect(formatter.format('image', 'http://img.dev/a.png')).toEqual({
        src: 'http://img.dev/a.png',
        size: 40
      })
    })

    it('size 配置覆盖默认值', () => {
      expect(formatter.format('image', 'http://img.dev/a.png', { size: 80 })).toEqual({
        src: 'http://img.dev/a.png',
        size: 80
      })
    })

    it('null / undefined 输出空 src 的结构化对象', () => {
      expect(formatter.format('image', null)).toEqual({ src: '', size: 40 })
      expect(formatter.format('image', undefined)).toEqual({ src: '', size: 40 })
    })
  })

  describe('link 链接', () => {
    it('默认返回地址与显示文本（展示地址本身）', () => {
      expect(formatter.format('link', 'https://example.com')).toEqual({
        href: 'https://example.com',
        text: 'https://example.com'
      })
    })

    it('text 配置覆盖显示文本', () => {
      expect(formatter.format('link', 'https://example.com', { text: '示例' })).toEqual({
        href: 'https://example.com',
        text: '示例'
      })
    })

    it('null / undefined 输出空地址与空文本', () => {
      expect(formatter.format('link', null)).toEqual({ href: '', text: '' })
      expect(formatter.format('link', undefined)).toEqual({ href: '', text: '' })
    })
  })

  describe('tags 标签', () => {
    it('数组默认用顿号拼接', () => {
      expect(formatter.format('tags', ['前端', '工具'])).toBe('前端、工具')
    })

    it('separator 覆盖默认分隔符', () => {
      expect(formatter.format('tags', ['a', 'b'], { separator: ',' })).toBe('a,b')
    })

    it('单个非数组值视为一个标签，空值过滤', () => {
      expect(formatter.format('tags', '前端')).toBe('前端')
      expect(formatter.format('tags', ['a', null, 'b'])).toBe('a、b')
      expect(formatter.format('tags', null)).toBe('')
      expect(formatter.format('tags', undefined)).toBe('')
    })
  })

  describe('输出形态', () => {
    it('纯文本预设（text / number / currency / percent / date / datetime / tags）返回 string', () => {
      expect(formatter.format('text', 'x')).toBeTypeOf('string')
      expect(formatter.format('number', 1)).toBeTypeOf('string')
      expect(formatter.format('currency', 1)).toBeTypeOf('string')
      expect(formatter.format('percent', 0.1)).toBeTypeOf('string')
      expect(formatter.format('date', mar15())).toBeTypeOf('string')
      expect(formatter.format('datetime', mar15())).toBeTypeOf('string')
      expect(formatter.format('tags', ['x'])).toBeTypeOf('string')
    })

    it('image / link 返回结构化对象而非 string', () => {
      const image = formatter.format('image', 'a.png')
      expect(image).not.toBeTypeOf('string')
      expect(image).toEqual({ src: 'a.png', size: 40 })

      const link = formatter.format('link', 'https://example.com')
      expect(link).not.toBeTypeOf('string')
      expect(link).toEqual({ href: 'https://example.com', text: 'https://example.com' })
    })
  })
})
