import { n, $n, Decimal } from '@cat-kit/core'
import { describe, it, expect } from 'vitest'

describe('数字工具函数', () => {
  describe('Num类 - n()', () => {
    describe('currency', () => {
      it('应该将数字格式化为人民币', () => {
        expect(n(1234567.89).currency('CNY', 2)).toBe('1,234,567.89')
        expect(n(1234567.8).currency('CNY', 2)).toBe('1,234,567.80')
        expect(n(1234567).currency('CNY', 2)).toBe('1,234,567.00')
      })

      it('应该处理负数', () => {
        expect(n(-1234567.89).currency('CNY', 2)).toBe('-1,234,567.89')
        expect(n(-100).currency('CNY', 2)).toBe('-100.00')
      })

      it('应该处理不同的精度', () => {
        expect(n(123.456789).currency('CNY', 0)).toBe('123') // 四舍五入
        expect(n(123.456789).currency('CNY', 2)).toBe('123.46')
        expect(n(123.456789).currency('CNY', 4)).toBe('123.4568')
      })

      it('应该支持配置对象', () => {
        expect(n(123.456).currency('CNY', { precision: 2 })).toBe('123.46')
        expect(n(123.456).currency('CNY', { minPrecision: 2, maxPrecision: 4 })).toBe('123.456')
      })

      it('应该将数字转换为中文大写', () => {
        expect(n(0).currency('CNY_HAN')).toBe('零元整')
        expect(n(123.45).currency('CNY_HAN')).toBe('壹佰贰拾叁元肆角伍分')
        expect(n(1234).currency('CNY_HAN')).toContain('壹仟贰佰叁拾肆元')
        expect(n(10000).currency('CNY_HAN')).toContain('壹万元')
      })

      it('应该处理大数字的中文大写', () => {
        expect(n(123456789).currency('CNY_HAN')).toContain('壹亿贰仟叁佰肆拾伍万陆仟柒佰捌拾玖元')
        expect(n(1000000).currency('CNY_HAN')).toContain('壹佰万元')
      })

      it('应该处理负数的中文大写', () => {
        expect(n(-123.45).currency('CNY_HAN')).toBe('负壹佰贰拾叁元肆角伍分')
      })

      it('应该处理小数的中文大写', () => {
        expect(n(0.12).currency('CNY_HAN')).toContain('壹角贰分')
        expect(n(0.123).currency('CNY_HAN')).toContain('壹角贰分叁毫')
        expect(n(0.1234).currency('CNY_HAN')).toContain('壹角贰分叁毫肆厘')
      })
    })

    describe('fixed', () => {
      it('应该固定小数位数', () => {
        expect(n(123.456).fixed(2)).toBe('123.46')
        expect(n(123.4).fixed(2)).toBe('123.40')
        expect(n(123).fixed(2)).toBe('123.00')
      })

      it('应该支持四舍五入', () => {
        expect(n(123.445).fixed(2)).toBe('123.45')
        expect(n(123.455).fixed(2)).toBe('123.46')
      })

      it('应该支持最小最大精度', () => {
        expect(n(123.456).fixed({ minPrecision: 2, maxPrecision: 4 })).toBe('123.456')
        expect(n(123.4).fixed({ minPrecision: 2 })).toBe('123.40')
        expect(n(123.45678).fixed({ maxPrecision: 3 })).toBe('123.457')
      })

      it('应该处理整数', () => {
        expect(n(123).fixed(0)).toBe('123')
        expect(n(123.5).fixed(0)).toBe('124')
      })
    })

    describe('each', () => {
      it('应该遍历数字', () => {
        const result: number[] = []
        n(5).each((i) => result.push(i))
        expect(result).toEqual([1, 2, 3, 4, 5])
      })

      it('应该处理0和负数', () => {
        const result: number[] = []
        n(0).each((i) => result.push(i))
        expect(result).toEqual([])

        n(-3).each((i) => result.push(i))
        expect(result).toEqual([])
      })

      it('应该返回自身以支持链式调用', () => {
        const result: number[] = []
        const num = n(3)
        const returned = num.each((i) => result.push(i))
        expect(returned).toBe(num)
      })
    })

    describe('range', () => {
      it('应该限制数字在指定范围内', () => {
        expect(n(5).range(0, 10)).toBe(5)
        expect(n(15).range(0, 10)).toBe(10)
        expect(n(-5).range(0, 10)).toBe(0)
      })

      it('应该处理反向的最小最大值', () => {
        expect(n(5).range(10, 0)).toBe(5)
        expect(n(15).range(10, 0)).toBe(10)
        expect(n(-5).range(10, 0)).toBe(0)
      })

      it('应该处理边界值', () => {
        expect(n(0).range(0, 10)).toBe(0)
        expect(n(10).range(0, 10)).toBe(10)
      })
    })

    describe('max', () => {
      it('应该限制最大值', () => {
        expect(n(5).max(10)).toBe(5)
        expect(n(15).max(10)).toBe(10)
        expect(n(10).max(10)).toBe(10)
      })

      it('应该处理负数', () => {
        expect(n(-5).max(-10)).toBe(-10) // max限制最大值，-5 < -10，所以返回-10
        expect(n(-15).max(-10)).toBe(-15)
      })
    })

    describe('min', () => {
      it('应该限制最小值', () => {
        expect(n(5).min(0)).toBe(5)
        expect(n(-5).min(0)).toBe(0)
        expect(n(0).min(0)).toBe(0)
      })

      it('应该处理负数', () => {
        expect(n(-5).min(-10)).toBe(-5)
        expect(n(-15).min(-10)).toBe(-10)
      })
    })
  })

  describe('$n工具函数', () => {
    describe('formatter', () => {
      it('应该创建数字格式化器', () => {
        const formatter = $n.formatter({ style: 'decimal', precision: 2 })
        expect(formatter.format(1234.5)).toBe('1,234.50')
      })

      it('应该支持货币格式', () => {
        const formatter = $n.formatter({ style: 'currency', currency: 'CNY', precision: 2 })
        expect(formatter.format(1234.5)).toBe('¥1,234.50')
      })

      it('应该支持百分比格式', () => {
        const formatter = $n.formatter({ style: 'percent', precision: 2 })
        expect(formatter.format(0.1234)).toBe('12.34%')
      })

      it('应该支持科学计数法', () => {
        const formatter = $n.formatter({ notation: 'scientific', precision: 2 })
        expect(formatter.format(1234567)).toBe('1.23E6')
      })
    })

    describe('plus', () => {
      it('应该正确相加多个数字', () => {
        expect($n.plus(0.1, 0.2)).toBe(0.3)
        expect($n.plus(1, 2, 3, 4, 5)).toBe(15)
      })

      it('应该处理小数精度问题', () => {
        expect($n.plus(0.1, 0.2)).toBe(0.3)
        expect($n.plus(0.07, 0.01)).toBe(0.08)
      })

      it('应该处理负数', () => {
        expect($n.plus(-1, -2, -3)).toBe(-6)
        expect($n.plus(1, -2, 3)).toBe(2)
      })
    })

    describe('minus', () => {
      it('应该正确相减多个数字', () => {
        expect($n.minus(10, 5)).toBe(5)
        expect($n.minus(10, 2, 3)).toBe(5)
      })

      it('应该处理小数精度问题', () => {
        expect($n.minus(0.3, 0.2)).toBe(0.1)
        expect($n.minus(1.5, 1.2)).toBe(0.3)
      })

      it('应该处理负数', () => {
        expect($n.minus(-10, -5)).toBe(-5)
        expect($n.minus(10, -5)).toBe(15)
      })
    })

    describe('mul', () => {
      it('应该正确相乘两个数字', () => {
        expect($n.mul(2, 3)).toBe(6)
        expect($n.mul(10, 0.5)).toBe(5)
      })

      it('应该处理小数精度问题', () => {
        expect($n.mul(0.1, 0.2)).toBe(0.02)
        expect($n.mul(0.07, 100)).toBe(7)
      })

      it('应该处理负数', () => {
        expect($n.mul(-2, 3)).toBe(-6)
        expect($n.mul(-2, -3)).toBe(6)
      })
    })

    describe('div', () => {
      it('应该正确相除两个数字', () => {
        expect($n.div(6, 2)).toBe(3)
        expect($n.div(10, 4)).toBe(2.5)
      })

      it('应该处理小数精度问题', () => {
        expect($n.div(0.3, 0.1)).toBe(3)
        expect($n.div(0.9, 3)).toBe(0.3)
      })

      it('应该处理负数', () => {
        expect($n.div(-6, 2)).toBe(-3)
        expect($n.div(-6, -2)).toBe(3)
      })
    })

    describe('sum', () => {
      it('应该正确求和', () => {
        expect($n.sum(1, 2, 3, 4, 5)).toBe(15)
        expect($n.sum(0.1, 0.2, 0.3)).toBe(0.6)
      })

      it('应该和plus相同', () => {
        const numbers = [1, 2, 3, 4, 5]
        expect($n.sum(...numbers)).toBe($n.plus(...numbers))
      })
    })

    describe('calc', () => {
      it('应该支持基本算术运算', () => {
        expect($n.calc('1 + 1')).toBe(2)
        expect($n.calc('10 - 2')).toBe(8)
        expect($n.calc('3 * 4')).toBe(12)
        expect($n.calc('10 / 2')).toBe(5)
      })

      it('应该支持运算符优先级', () => {
        expect($n.calc('1 + 2 * 3')).toBe(7)
        expect($n.calc('10 / 2 * 5')).toBe(25) // 从左到右
        expect($n.calc('2 * 3 + 4 * 5')).toBe(26)
      })

      it('应该支持括号', () => {
        expect($n.calc('(1 + 2) * 3')).toBe(9)
        expect($n.calc('1 + 3 * (4 / 2)')).toBe(7)
        expect($n.calc('((1 + 2) * (3 + 4)) / 7')).toBe(3)
      })

      it('应该处理小数精度', () => {
        expect($n.calc('0.1 + 0.2')).toBe(0.3)
        expect($n.calc('1.0 - 0.9')).toBe(0.1)
        expect($n.calc('19.9 * 100')).toBe(1990)
        expect($n.calc('0.3 / 0.1')).toBe(3)
      })

      it('应该处理科学计数法', () => {
        expect($n.calc('1e-7 + 2e-7')).toBe(3e-7)
        expect($n.calc('1.2e3 + 3.4e2')).toBe(1540)
      })

      it('应该忽略空格', () => {
        expect($n.calc(' 1 +   2 ')).toBe(3)
      })

      it('应该支持一元负号', () => {
        expect($n.calc('-1 + 2')).toBe(1)
        expect($n.calc('1+-2')).toBe(-1)
        expect($n.calc('-(1+2)')).toBe(-3)
        expect($n.calc('-0.5 * 2')).toBe(-1)
      })

      it('非法表达式时应抛出错误', () => {
        expect(() => $n.calc('1 +')).toThrow()
        expect(() => $n.calc('1 + * 2')).toThrow()
        expect(() => $n.calc('(1+2')).toThrow()
      })
    })

    describe('decimal / Decimal 链式高精度 API', () => {
      it('应该创建 Decimal 实例并支持解析各种格式', () => {
        expect($n.decimal('0.1')).toBeInstanceOf(Decimal)
        expect(new Decimal('.5').toNumber()).toBe(0.5)
        expect(new Decimal('-.5').toNumber()).toBe(-0.5)
        expect(new Decimal('+.5').toNumber()).toBe(0.5)
        expect(new Decimal('1e-5').toString()).toBe('0.00001')
        expect(new Decimal('+1e-5').toString()).toBe('0.00001')
        expect(new Decimal('1.2E+3').toString()).toBe('1200')
        expect(new Decimal('1e21').toString()).toBe('1000000000000000000000')
        expect(new Decimal(new Decimal('1.5')).toString()).toBe('1.5')
      })

      it('非法字符串应抛出明确错误', () => {
        for (const s of ['abc', '', '   ', '1.2.3', '.', '1e', '1e+', '1e2e3', '1e2.3']) {
          expect(() => new Decimal(s)).toThrow(Error)
        }
      })

      it('算术方法不可变，返回新实例', () => {
        const a = new Decimal('0.1')
        const b = a.plus('0.2')
        expect(a.toString()).toBe('0.1')
        expect(b.toString()).toBe('0.3')
        expect(b).not.toBe(a)
        expect(new Decimal('0.3').minus('0.1').toString()).toBe('0.2')
        expect(new Decimal('0.1').mul('0.2').toString()).toBe('0.02')
        expect(new Decimal('0.3').div('0.1').toString()).toBe('3')
      })

      it('应该支持一元运算与高精度链式调用', () => {
        expect(new Decimal('1.2').neg().toString()).toBe('-1.2')
        expect(new Decimal('-2.5').abs().toString()).toBe('2.5')
        expect(new Decimal('1.2').neg().abs().toString()).toBe('1.2')
        expect(new Decimal('0.1').plus('0.2').mul('10').minus('1').div('2').toString()).toBe('1')
        expect($n.decimal('12345678901234567890.123456789').plus('0.000000001').toFixed(9)).toBe(
          '12345678901234567890.123456790'
        )
        expect($n.decimal('12345678901234567890.123456789').mul('2').toFixed(9)).toBe(
          '24691357802469135780.246913578'
        )
        expect(new Decimal('10000000000000000').plus(1).minus('10000000000000000').toString()).toBe(
          '1'
        )
      })

      it('div 应同时满足小数位数与有效数字精度并四舍五入', () => {
        expect(new Decimal(1).div(1e21).toString()).toBe('0.000000000000000000001')
        expect(new Decimal(1).div(1e21).toNumber()).toBe(1e-21)
        expect(new Decimal(2).div(3e5).toString()).toBe('0.0000066666666666666666667')
        expect(new Decimal(2).div(3e5).toNumber()).toBe(6.666666666666667e-6)
        expect(new Decimal('1').div('3').toFixed(20)).toBe('0.33333333333333333333')
        expect(new Decimal('1').div('3', 5).toString()).toBe('0.33333')
        expect(new Decimal('-1').div('3', 5).toString()).toBe('-0.33333')
        expect(new Decimal('2').div('3', 5).toString()).toBe('0.66667')
      })

      it('除零应保留 JS 有符号零语义', () => {
        expect(new Decimal(1).div(0).toString()).toBe('Infinity')
        expect(new Decimal(1).div(-0).toString()).toBe('-Infinity')
        expect(new Decimal(-1).div(-0).toString()).toBe('Infinity')
        expect(new Decimal(1).div('-0').toString()).toBe('-Infinity')
        expect(new Decimal(0).div(0).toString()).toBe('NaN')
      })

      it('比较运算与 NaN 语义', () => {
        expect(new Decimal('1.5').cmp('1.2')).toBe(1)
        expect(new Decimal('1.2').cmp('1.2')).toBe(0)
        expect(new Decimal('1.2').cmp('1.5')).toBe(-1)
        expect(new Decimal('1.0').eq('1')).toBe(true)
        expect(new Decimal('1.5').gt('1.2')).toBe(true)
        expect(new Decimal('1.5').gte('1.5')).toBe(true)
        expect(new Decimal('1.2').lt('1.5')).toBe(true)
        expect(new Decimal('1.2').lte('1.2')).toBe(true)
        expect(new Decimal('1.000000000000000000001').gt('1')).toBe(true)
        expect(new Decimal(Infinity).gt('1e400')).toBe(true)
        expect(new Decimal(-Infinity).lt('-1e400')).toBe(true)

        const nan = new Decimal(NaN)
        expect(Number.isNaN(nan.cmp(1))).toBe(true)
        expect(Number.isNaN(new Decimal(1).cmp(NaN))).toBe(true)
        expect(nan.eq(NaN)).toBe(false)
        expect(nan.eq(1)).toBe(false)
        expect(nan.gt(0)).toBe(false)
        expect(nan.gte(0)).toBe(false)
        expect(nan.lt(0)).toBe(false)
        expect(nan.lte(0)).toBe(false)
      })

      it('转换与格式化方法', () => {
        const d = new Decimal('1.234567890123456789')
        expect(d.toNumber()).toBe(1.2345678901234567)
        expect(d.valueOf()).toBe(d.toNumber())
        expect(+d).toBe(d.toNumber())
        expect(new Decimal('1.2300').toString()).toBe('1.23')
        expect(d.toFixed()).toBe(d.toString())
        expect(new Decimal('1.005').toFixed(2)).toBe('1.01')
        expect(new Decimal('-1.005').toFixed(2)).toBe('-1.01')
        expect(new Decimal('-0.001').toFixed(2)).toBe('0.00')
        expect(new Decimal('0.1').toFixed(20)).toBe('0.10000000000000000000')
        expect(d.toFixed(17)).toBe('1.23456789012345679')
        expect(new Decimal('123.4567').toFixed({ minPrecision: 2, maxPrecision: 3 })).toBe(
          '123.457'
        )
        expect(new Decimal('123.4').toFixed({ minPrecision: 2 })).toBe('123.40')
      })

      it('currency 应直接基于十进制字符串格式化', () => {
        expect(new Decimal('1234567.895').currency('CNY', 2)).toBe('1,234,567.90')
        expect(new Decimal('1e21').currency('CNY', 2)).toBe('1,000,000,000,000,000,000,000.00')
        expect(new Decimal('1234').currency('CNY_HAN')).toBe('壹仟贰佰叁拾肆元整')
        expect(new Decimal('-0.00001').currency('CNY_HAN')).toBe('零元整')
      })

      it('非有限数应保留语义', () => {
        expect(new Decimal(NaN).toString()).toBe('NaN')
        expect(new Decimal(Infinity).toString()).toBe('Infinity')
        expect(new Decimal(-Infinity).toString()).toBe('-Infinity')
        expect(new Decimal('NaN').toString()).toBe('NaN')
        expect(new Decimal('Infinity').toString()).toBe('Infinity')
        expect(new Decimal('-Infinity').toString()).toBe('-Infinity')
        expect(Number.isNaN(new Decimal(NaN).toNumber())).toBe(true)
        expect(new Decimal(Infinity).toNumber()).toBe(Infinity)
        expect(new Decimal(-Infinity).toNumber()).toBe(-Infinity)

        expect(new Decimal(NaN).plus(1).toString()).toBe('NaN')
        expect(new Decimal(Infinity).plus(1).toString()).toBe('Infinity')
        expect(new Decimal(Infinity).minus(Infinity).toString()).toBe('NaN')
        expect(new Decimal(Infinity).mul(0).toString()).toBe('NaN')
        expect(new Decimal(Infinity).div(Infinity).toString()).toBe('NaN')
        expect(new Decimal(-Infinity).div(-0).toString()).toBe('Infinity')
        expect(new Decimal(1).div(Infinity).toNumber()).toBe(0)

        expect(new Decimal(NaN).currency('CNY')).toBe('NaN')
        expect(new Decimal(Infinity).currency('CNY')).toBe('Infinity')
        expect(new Decimal(-Infinity).currency('CNY')).toBe('-Infinity')
        expect(new Decimal(NaN).currency('CNY_HAN')).toBe('')
        expect(new Decimal(Infinity).currency('CNY_HAN')).toBe('')
      })
    })

    describe('多参数与混合入参', () => {
      it('$n.mul 应支持多参数', () => {
        expect($n.mul(2, 3, 4)).toBe(24)
        expect($n.mul(0.1, 0.2, 3)).toBe(0.06)
        expect($n.mul('1.5', 2, $n.decimal('2'))).toBe(6)
        expect($n.mul($n.decimal('0.1'), '0.2', 3)).toBe(0.06)
      })

      it('plus / minus / sum / div 应支持 Decimal 与字符串混参', () => {
        expect($n.plus($n.decimal('0.1'), '0.2', 0.3)).toBe(0.6)
        expect($n.minus($n.decimal('1.0'), '0.9')).toBe(0.1)
        expect($n.minus('1.0', $n.decimal('0.9'))).toBe(0.1)
        expect($n.sum($n.decimal('0.1'), '0.2', 0.3)).toBe(0.6)
        expect($n.div($n.decimal('0.3'), $n.decimal('0.1'))).toBe(3)
      })
    })

    describe('缺陷回归测试', () => {
      describe('toFixed 负数进位', () => {
        it('负数舍入进位时应向负无穷方向舍入', () => {
          expect(n(-1.6).fixed(0)).toBe('-2')
          expect(n(-1.5).fixed(0)).toBe('-2')
          expect(n(-999.9).fixed(0)).toBe('-1000')
        })

        it('fixed 负数小数部分进位', () => {
          expect(n(-1.99).fixed(1)).toBe('-2.0')
        })
      })

      describe('CNY 负数进位', () => {
        it('负数舍入进位时应正确处理千分位', () => {
          expect(n(-999.9).currency('CNY', { precision: 0 })).toBe('-1,000')
        })
      })

      describe('CNY_HAN 边界与零值', () => {
        it('负超大数应返回空字符串', () => {
          expect(n(-999999999999999.9999).currency('CNY_HAN')).toBe('')
        })

        it('纯小数应包含零元前缀', () => {
          expect(n(0.01).currency('CNY_HAN')).toBe('零元壹分')
          expect(n(0.1).currency('CNY_HAN')).toBe('零元壹角')
        })
      })

      describe('calc 非法数字格式', () => {
        it('包含多个小数点的数字应抛出错误', () => {
          expect(() => $n.calc('1.2.3 + 1')).toThrow()
        })

        it('多个指数、孤立小数点、指数缺数字应抛出错误', () => {
          expect(() => $n.calc('1e2e3')).toThrow()
          expect(() => $n.calc('1e+')).toThrow()
          expect(() => $n.calc('1e')).toThrow()
          expect(() => $n.calc('.')).toThrow()
          expect(() => $n.calc('1..2')).toThrow()
        })
      })

      describe('calc 精度与一元运算符', () => {
        it('应正确处理一元正负号', () => {
          expect($n.calc('2 * -(1 + 2)')).toBe(-6)
          expect($n.calc('10 / -(1 + 1)')).toBe(-5)
          expect($n.calc('- 1 + 2')).toBe(1)
          expect($n.calc('--1')).toBe(1)
          expect($n.calc('-(1+2)')).toBe(-3)
          expect($n.calc('+1e-5')).toBe(0.00001)
        })

        it('中间计算不应丢失精度', () => {
          expect($n.calc('1 / 3 * 3')).toBe(1)
          expect($n.calc('10000000000000000 + 1 - 10000000000000000')).toBe(1)
        })

        it('除零后继续计算应返回 Infinity', () => {
          expect($n.calc('1 / 0 + 1')).toBe(Infinity)
        })
      })

      describe('$n 大数精度', () => {
        it('当系数乘积超过安全整数范围时应保持精度', () => {
          expect($n.plus('1234567890123456.1', '0.1')).toBe(1234567890123456.2)
        })

        it('plus 含 NaN 应返回 NaN', () => {
          expect($n.plus(NaN, 1)).toBeNaN()
        })

        it('div 极小数与舍入应保持精度', () => {
          expect($n.div(1, 1e21)).toBe(1e-21)
          expect($n.div(2, 3e5)).toBe(6.666666666666667e-6)
        })
      })

      describe('$n.div 除零符号', () => {
        it('除数为 -0 时应返回正确符号的 Infinity', () => {
          expect($n.div(1, -0)).toBe(-Infinity)
          expect($n.div(-1, -0)).toBe(Infinity)
        })
      })

      describe('格式化边界与科学计数法', () => {
        it('fixed 应正确展开科学计数法', () => {
          expect(n(1e-7).fixed(2)).toBe('0.00')
          expect(n(1.23e-7).fixed(2)).toBe('0.00')
          expect(n(1e21).fixed(0)).toBe('1000000000000000000000')
        })

        it('CNY 应正确展开大科学计数法并添加千分位', () => {
          expect(n(1e21).currency('CNY', 2)).toBe('1,000,000,000,000,000,000,000.00')
        })

        it('非有限数格式化', () => {
          expect(n(NaN).fixed(2)).toBe('NaN')
          expect(n(Infinity).fixed(2)).toBe('Infinity')
          expect(n(-Infinity).fixed(2)).toBe('-Infinity')
          expect(n(NaN).currency('CNY', 2)).toBe('NaN')
          expect(n(Infinity).currency('CNY', 2)).toBe('Infinity')
          expect(n(-Infinity).currency('CNY', 2)).toBe('-Infinity')
          expect(n(NaN).currency('CNY_HAN')).toBe('')
          expect(n(Infinity).currency('CNY_HAN')).toBe('')
          expect(n(-Infinity).currency('CNY_HAN')).toBe('')
        })

        it('舍入后为全零时应去掉负号', () => {
          expect(n(-0.001).fixed(2)).toBe('0.00')
          expect(n(-0.001).currency('CNY', 2)).toBe('0.00')
        })

        it('CNY_HAN 纯整数与舍入为零', () => {
          expect(n(1234).currency('CNY_HAN')).toBe('壹仟贰佰叁拾肆元整')
          expect(n(-0.00001).currency('CNY_HAN')).toBe('零元整')
          expect(n(0.1234).currency('CNY_HAN')).toBe('零元壹角贰分叁毫肆厘')
        })

        it('fixed 应支持大精度且无 15 位限制', () => {
          expect(n(0.1).fixed(20)).toBe('0.10000000000000000000')
          expect(n(0.12345).fixed(20)).toBe('0.12345000000000000000')
          expect(n(0.29).fixed(20)).toBe('0.29000000000000000000')
          expect(n(-1.5).fixed(0)).toBe('-2')
        })
      })
    })
  })
})
