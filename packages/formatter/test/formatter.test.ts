import { createFormatter, formatter, builtinDataTypes, builtinPresets } from '@cat-kit/formatter'
import type { PresetEntry } from '@cat-kit/formatter'
import { describe, it, expect } from 'vitest'

describe('createFormatter 工厂', () => {
  describe('getPresetOptions 按数据类型查询', () => {
    it('number 返回数字域预设选项（含中文 label 与默认 config）', () => {
      expect(createFormatter().getPresetOptions('number')).toEqual([
        { value: 'number', label: '数字', config: { precision: 2, separator: ',', prefix: '', suffix: '' } },
        { value: 'currency', label: '货币', config: { precision: 2, separator: ',', prefix: '¥', suffix: '' } },
        { value: 'percent', label: '百分比', config: { precision: 2, prefix: '', suffix: '%' } }
      ])
    })

    it('string / date 返回各自预设选项', () => {
      const fmt = createFormatter()
      expect(fmt.getPresetOptions('string').map((o) => o.value)).toEqual(['text', 'image', 'link', 'tags'])
      expect(fmt.getPresetOptions('date').map((o) => o.label)).toEqual(['日期', '日期时间'])
    })

    it('boolean 无预设，返回空数组', () => {
      expect(createFormatter().getPresetOptions('boolean')).toEqual([])
    })

    it('未注册的数据类型抛错', () => {
      expect(() => createFormatter().getPresetOptions('unknown')).toThrow('未注册的数据类型')
    })
  })

  describe('format 转换', () => {
    it('按预设 + 配置转换值', () => {
      const fmt = createFormatter()
      expect(fmt.format('currency', 1234.5)).toBe('¥1,234.50')
      expect(fmt.format('text', 'abcdef', { maxLength: 3 })).toBe('abc')
    })

    it('未注册的预设抛错', () => {
      expect(() => createFormatter().format('unknown', 1)).toThrow('未注册的预设')
    })
  })

  describe('三类扩展', () => {
    /** 业务预设示例：审核状态 */
    const reviewStatusPreset: PresetEntry = {
      label: '审核状态',
      config: {},
      transform: (value) => (value === 1 ? '通过' : '驳回')
    }

    it('extend 注入自定义预设与自定义数据类型，返回新实例', () => {
      const fmt = createFormatter()
      const extended = fmt.extend({
        presets: { reviewStatus: reviewStatusPreset },
        dataTypes: {
          reviewStatus: {
            label: '审核状态',
            presets: ['reviewStatus'],
            defaultTransform: (value) => (value === 1 ? '通过' : '驳回')
          }
        }
      })

      expect(extended.getPresetOptions('reviewStatus')).toEqual([
        { value: 'reviewStatus', label: '审核状态', config: {} }
      ])
      expect(extended.format('reviewStatus', 1)).toBe('通过')
      expect(extended.format('reviewStatus', 0)).toBe('驳回')
    })

    it('同 id 覆盖内置条目，仅对新实例生效', () => {
      const fmt = createFormatter()
      const overridden: PresetEntry = { label: '整数', config: {}, transform: () => 'int' }
      const extended = fmt.extend({ presets: { number: overridden } })

      expect(extended.format('number', 1234.5)).toBe('int')
      expect(extended.getPresetOptions('number')[0]).toEqual({
        value: 'number',
        label: '整数',
        config: {}
      })
      // 原实例不受影响
      expect(fmt.format('number', 1234.5)).toBe('1,234.50')
      expect(fmt.getPresetOptions('number')[0].label).toBe('数字')
    })

    it('按 value 覆盖预设 label 与数据类型 label（支持国际化）', () => {
      const fmt = createFormatter()
      const english = fmt.extend({
        labels: {
          presets: { number: 'Number', currency: 'Currency' },
          dataTypes: { number: 'Number' }
        }
      })

      const options = english.getPresetOptions('number')
      expect(options.map((o) => o.label)).toEqual(['Number', 'Currency', '百分比'])
      expect(english.dataTypes.number?.label).toBe('Number')
      // 原实例仍为默认中文
      expect(fmt.getPresetOptions('number').map((o) => o.label)).toEqual(['数字', '货币', '百分比'])
      expect(fmt.dataTypes.number?.label).toBe('数字')
    })

    it('createFormatter 工厂参数与 extend 等效注入三类扩展', () => {
      const fmt = createFormatter({
        presets: { reviewStatus: reviewStatusPreset },
        dataTypes: {
          reviewStatus: { label: '审核状态', presets: ['reviewStatus'], defaultTransform: () => '' }
        },
        labels: { presets: { reviewStatus: '审核' } }
      })

      expect(fmt.format('reviewStatus', 1)).toBe('通过')
      expect(fmt.getPresetOptions('reviewStatus')[0].label).toBe('审核')
    })

    it('扩展可逐层叠加（extend 链）', () => {
      const base = createFormatter()
      const withPreset = base.extend({
        presets: { reviewStatus: reviewStatusPreset },
        dataTypes: {
          reviewStatus: { label: '审核状态', presets: ['reviewStatus'], defaultTransform: () => '' }
        }
      })
      const localized = withPreset.extend({ labels: { presets: { reviewStatus: 'Review' } } })

      expect(localized.getPresetOptions('reviewStatus')[0].label).toBe('Review')
      expect(withPreset.getPresetOptions('reviewStatus')[0].label).toBe('审核状态')
    })
  })

  describe('字典不可变', () => {
    it('实例持有的字典已冻结，赋值抛错', () => {
      const fmt = createFormatter()
      expect(Object.isFrozen(fmt.dataTypes)).toBe(true)
      expect(Object.isFrozen(fmt.presets)).toBe(true)
      expect(() => {
        ;(fmt.presets as Record<string, unknown>)['extra'] = 1
      }).toThrow()
    })

    it('extend 不修改原实例字典，扩展前后两个实例互不影响', () => {
      const fmt = createFormatter()
      const before = fmt.presets
      const extended = fmt.extend({
        presets: { reviewStatus: { label: '审核状态', config: {}, transform: () => '' } },
        dataTypes: {
          reviewStatus: { label: '审核状态', presets: ['reviewStatus'], defaultTransform: () => '' }
        },
        labels: { presets: { text: 'Text' } }
      })

      // 新实例持有新字典，原实例字典引用与内容均不变
      expect(fmt.presets).toBe(before)
      expect(fmt.presets).not.toHaveProperty('reviewStatus')
      expect(fmt.dataTypes).not.toHaveProperty('reviewStatus')
      expect(fmt.presets.text?.label).toBe('文本')
      expect(() => fmt.getPresetOptions('reviewStatus')).toThrow('未注册的数据类型')

      expect(extended.presets).not.toBe(fmt.presets)
      expect(extended.dataTypes).not.toBe(fmt.dataTypes)
      expect(extended.presets.reviewStatus?.label).toBe('审核状态')
      expect(extended.presets.text?.label).toBe('Text')
      expect(Object.isFrozen(extended.presets)).toBe(true)
    })

    it('扩展不修改内置字典本体', () => {
      createFormatter().extend({
        presets: { number: { label: '整数', config: {}, transform: () => '' } },
        labels: { presets: { text: 'Text' } }
      })

      expect(builtinPresets.number.label).toBe('数字')
      expect(builtinPresets.text.label).toBe('文本')
      expect(builtinDataTypes.number.label).toBe('数字')
      expect(builtinPresets).not.toHaveProperty('reviewStatus')
    })
  })

  describe('默认实例', () => {
    it('与无参 createFormatter() 的字典与行为一致', () => {
      const fresh = createFormatter()

      expect(formatter.dataTypes).toEqual(fresh.dataTypes)
      expect(formatter.presets).toEqual(fresh.presets)
      for (const dataType of ['string', 'number', 'date', 'boolean'] as const) {
        expect(formatter.getPresetOptions(dataType)).toEqual(fresh.getPresetOptions(dataType))
      }
      expect(formatter.format('currency', 1234.5)).toBe(fresh.format('currency', 1234.5))
      expect(formatter.format('datetime', new Date(2024, 2, 15, 10, 30, 5))).toBe(
        fresh.format('datetime', new Date(2024, 2, 15, 10, 30, 5))
      )
    })
  })
})
