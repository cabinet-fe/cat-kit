/**
 * 高精度十进制数实现
 * 基于 BigInt 尾数 + 小数位数，解决浮点数精度问题
 */

import {
  formatCurrencyString,
  formatFixedString,
  type CurrencyConfig,
  type CurrencyType
} from './format'

/** 十进制输入类型 */
export type DecimalInput = number | string | Decimal

/** 非有限值类型 */
type NonFinite = 'NaN' | 'Infinity' | '-Infinity'

/** 安全整数上限 */
const MAX_SAFE_INT = 9007199254740991n

/** 10 的幂缓存（BigInt，0..32） */
const POW10_BIGINT: bigint[] = [1n]
for (let i = 1; i <= 32; i++) {
  POW10_BIGINT.push(POW10_BIGINT[i - 1]! * 10n)
}

/** 10 的幂缓存（number，0..22） */
export const POW10_NUM: number[] = [1]
for (let i = 1; i <= 22; i++) {
  POW10_NUM.push(POW10_NUM[i - 1]! * 10)
}

/** 获取 10 的 BigInt 幂 */
function pow10BigInt(exp: number): bigint {
  return exp <= 32 ? POW10_BIGINT[exp]! : POW10_BIGINT[32]! * 10n ** BigInt(exp - 32)
}

/** 创建有限十进制数（内部使用） */
function createFiniteDecimal(n: bigint, scale: number, negZero = false): Decimal {
  const res = Object.create(Decimal.prototype) as Decimal
  res.n = n
  res.scale = scale
  res.nonFinite = null
  res.negZero = negZero
  simplifyDecimal(res)
  return res
}

/** 创建非有限十进制数（内部使用） */
function createSpecialDecimal(kind: NonFinite): Decimal {
  const res = Object.create(Decimal.prototype) as Decimal
  res.n = 0n
  res.scale = 0
  res.nonFinite = kind
  res.negZero = false
  return res
}

/** 去尾零（内部使用） */
function simplifyDecimal(d: Decimal) {
  if (d.n === 0n) {
    d.scale = 0
    return
  }
  if (d.scale === 0 || d.n % 10n !== 0n) return
  for (const step of [16, 8, 4, 2, 1] as const) {
    const divisor = POW10_BIGINT[step]!
    while (d.scale >= step && d.n % divisor === 0n) {
      d.n /= divisor
      d.scale -= step
    }
  }
}

export class Decimal {
  /** 整数尾数（已包含符号） */
  n: bigint
  /** 小数位数 */
  scale: number
  /** 非有限值类型；有限数为 null */
  nonFinite: NonFinite | null
  /** 是否为负零（用于保留除零等符号语义） */
  negZero: boolean

  constructor(v: DecimalInput) {
    this.n = 0n
    this.scale = 0
    this.nonFinite = null
    this.negZero = false

    if (v instanceof Decimal) {
      this.n = v.n
      this.scale = v.scale
      this.nonFinite = v.nonFinite
      this.negZero = v.negZero
      return
    }

    if (typeof v === 'number') {
      if (Number.isNaN(v)) {
        this.nonFinite = 'NaN'
        return
      }
      if (v === Infinity) {
        this.nonFinite = 'Infinity'
        return
      }
      if (v === -Infinity) {
        this.nonFinite = '-Infinity'
        return
      }
      if (Object.is(v, -0)) {
        this.negZero = true
        return
      }
      this.parseString(String(v))
      return
    }

    this.parseString(v)
  }

  /** 解析十进制字符串（支持符号、前导小数点、科学计数法） */
  private parseString(input: string) {
    const s = input.trim()
    if (!s) throw new Error(`Invalid decimal: ${input}`)
    if (s === 'NaN') {
      this.nonFinite = 'NaN'
      return
    }
    if (s === 'Infinity' || s === '+Infinity') {
      this.nonFinite = 'Infinity'
      return
    }
    if (s === '-Infinity') {
      this.nonFinite = '-Infinity'
      return
    }

    const len = s.length
    let i = 0
    let negative = false
    const first = s.charCodeAt(0)
    if (first === 43) {
      i++
    } else if (first === 45) {
      negative = true
      i++
    }

    const intStart = i
    while (i < len) {
      const c = s.charCodeAt(i)
      if (c >= 48 && c <= 57) i++
      else break
    }
    const intPart = s.slice(intStart, i)

    let decPart = ''
    if (i < len && s.charCodeAt(i) === 46) {
      i++
      const decStart = i
      while (i < len) {
        const c = s.charCodeAt(i)
        if (c >= 48 && c <= 57) i++
        else break
      }
      decPart = s.slice(decStart, i)
    }

    if (intPart.length === 0 && decPart.length === 0) {
      throw new Error(`Invalid decimal: ${input}`)
    }

    let exp = 0
    if (i < len) {
      const c = s.charCodeAt(i)
      if (c === 101 || c === 69) {
        i++
        let expNeg = false
        if (i < len) {
          const sign = s.charCodeAt(i)
          if (sign === 43) i++
          else if (sign === 45) {
            expNeg = true
            i++
          }
        }
        const expStart = i
        while (i < len) {
          const d = s.charCodeAt(i)
          if (d >= 48 && d <= 57) i++
          else break
        }
        if (i === expStart) throw new Error(`Invalid decimal: ${input}`)
        exp = Number(s.slice(expStart, i))
        if (!Number.isFinite(exp)) throw new Error(`Invalid decimal: ${input}`)
        if (expNeg) exp = -exp
      }
    }

    if (i !== len) throw new Error(`Invalid decimal: ${input}`)

    let digits = intPart + decPart
    let scale = decPart.length - exp
    if (scale < 0) {
      digits += '0'.repeat(-scale)
      scale = 0
    }

    let start = 0
    while (start < digits.length - 1 && digits.charCodeAt(start) === 48) start++
    digits = digits.slice(start)

    this.scale = scale
    this.n = BigInt(digits)
    if (negative) this.n = -this.n

    if (this.n === 0n) {
      this.scale = 0
      if (negative) this.negZero = true
      return
    }
    simplifyDecimal(this)
  }

  plus(v: DecimalInput): Decimal {
    const other = v instanceof Decimal ? v : new Decimal(v)
    if (this.nonFinite || other.nonFinite) {
      if (this.nonFinite === 'NaN' || other.nonFinite === 'NaN') return createSpecialDecimal('NaN')
      if (this.nonFinite === 'Infinity') {
        return createSpecialDecimal(other.nonFinite === '-Infinity' ? 'NaN' : 'Infinity')
      }
      if (this.nonFinite === '-Infinity') {
        return createSpecialDecimal(other.nonFinite === 'Infinity' ? 'NaN' : '-Infinity')
      }
      return createSpecialDecimal(other.nonFinite!)
    }
    if (this.scale === other.scale) {
      return createFiniteDecimal(this.n + other.n, this.scale)
    }
    if (this.scale > other.scale) {
      return createFiniteDecimal(
        this.n + other.n * pow10BigInt(this.scale - other.scale),
        this.scale
      )
    }
    return createFiniteDecimal(
      this.n * pow10BigInt(other.scale - this.scale) + other.n,
      other.scale
    )
  }

  minus(v: DecimalInput): Decimal {
    const other = v instanceof Decimal ? v : new Decimal(v)
    if (this.nonFinite || other.nonFinite) {
      if (this.nonFinite === 'NaN' || other.nonFinite === 'NaN') return createSpecialDecimal('NaN')
      if (this.nonFinite === 'Infinity') {
        return createSpecialDecimal(other.nonFinite === 'Infinity' ? 'NaN' : 'Infinity')
      }
      if (this.nonFinite === '-Infinity') {
        return createSpecialDecimal(other.nonFinite === '-Infinity' ? 'NaN' : '-Infinity')
      }
      return createSpecialDecimal(other.nonFinite === 'Infinity' ? '-Infinity' : 'Infinity')
    }
    if (this.scale === other.scale) {
      return createFiniteDecimal(this.n - other.n, this.scale)
    }
    if (this.scale > other.scale) {
      return createFiniteDecimal(
        this.n - other.n * pow10BigInt(this.scale - other.scale),
        this.scale
      )
    }
    return createFiniteDecimal(
      this.n * pow10BigInt(other.scale - this.scale) - other.n,
      other.scale
    )
  }

  mul(v: DecimalInput): Decimal {
    const other = v instanceof Decimal ? v : new Decimal(v)
    if (this.nonFinite || other.nonFinite) {
      if (this.nonFinite === 'NaN' || other.nonFinite === 'NaN') return createSpecialDecimal('NaN')
      if ((!this.nonFinite && this.n === 0n) || (!other.nonFinite && other.n === 0n)) {
        return createSpecialDecimal('NaN')
      }
      const thisNegative = this.nonFinite
        ? this.nonFinite === '-Infinity'
        : this.n < 0n || this.negZero
      const otherNegative = other.nonFinite
        ? other.nonFinite === '-Infinity'
        : other.n < 0n || other.negZero
      return createSpecialDecimal(thisNegative !== otherNegative ? '-Infinity' : 'Infinity')
    }
    const n = this.n * other.n
    const negative = (this.n < 0n || this.negZero) !== (other.n < 0n || other.negZero)
    return createFiniteDecimal(n, this.scale + other.scale, n === 0n && negative)
  }

  div(v: DecimalInput, precision = 20): Decimal {
    const other = v instanceof Decimal ? v : new Decimal(v)
    if (this.nonFinite || other.nonFinite) {
      if (this.nonFinite === 'NaN' || other.nonFinite === 'NaN') return createSpecialDecimal('NaN')
      if (other.nonFinite) {
        if (this.nonFinite) return createSpecialDecimal('NaN')
        const negative = (this.n < 0n || this.negZero) !== (other.nonFinite === '-Infinity')
        return createFiniteDecimal(0n, 0, negative)
      }
      const thisNegative = this.nonFinite === '-Infinity'
      const otherNegative = other.n === 0n ? other.negZero : other.n < 0n
      return createSpecialDecimal(thisNegative !== otherNegative ? '-Infinity' : 'Infinity')
    }

    if (other.n === 0n) {
      if (this.n === 0n) return createSpecialDecimal('NaN')
      const negative = this.n < 0n !== other.negZero
      return createSpecialDecimal(negative ? '-Infinity' : 'Infinity')
    }

    if (this.n === 0n) {
      const negative = this.negZero !== (other.n < 0n || other.negZero)
      return createFiniteDecimal(0n, 0, negative)
    }

    const p = precision < 0 ? 0 : precision
    const s1 = this.scale
    const s2 = other.scale
    const negative = this.n < 0n !== other.n < 0n
    const absN1 = this.n < 0n ? -this.n : this.n
    const absN2 = other.n < 0n ? -other.n : other.n
    const len1 = absN1.toString().length
    const len2 = absN2.toString().length
    const k = Math.max(p + s2 - s1, p + len2 - len1, 0)
    const scaled = absN1 * pow10BigInt(k)
    let q = scaled / absN2
    const rem = scaled % absN2
    if (rem * 2n >= absN2) q += 1n
    const resultScale = k + s1 - s2
    return createFiniteDecimal(negative ? -q : q, resultScale)
  }

  neg(): Decimal {
    if (this.nonFinite) {
      if (this.nonFinite === 'NaN') return createSpecialDecimal('NaN')
      return createSpecialDecimal(this.nonFinite === 'Infinity' ? '-Infinity' : 'Infinity')
    }
    if (this.n === 0n) return createFiniteDecimal(0n, 0, !this.negZero)
    return createFiniteDecimal(-this.n, this.scale)
  }

  abs(): Decimal {
    if (this.nonFinite) {
      return createSpecialDecimal(this.nonFinite === '-Infinity' ? 'Infinity' : this.nonFinite)
    }
    if (this.n === 0n) return createFiniteDecimal(0n, 0)
    return createFiniteDecimal(this.n < 0n ? -this.n : this.n, this.scale)
  }

  cmp(v: DecimalInput): number {
    const other = v instanceof Decimal ? v : new Decimal(v)
    if (this.nonFinite === 'NaN' || other.nonFinite === 'NaN') return NaN
    if (this.nonFinite || other.nonFinite) {
      if (this.nonFinite === 'Infinity') {
        return other.nonFinite === 'Infinity' ? 0 : 1
      }
      if (this.nonFinite === '-Infinity') {
        return other.nonFinite === '-Infinity' ? 0 : -1
      }
      return other.nonFinite === 'Infinity' ? -1 : 1
    }
    let a = this.n
    let b = other.n
    if (this.scale > other.scale) {
      b *= pow10BigInt(this.scale - other.scale)
    } else if (this.scale < other.scale) {
      a *= pow10BigInt(other.scale - this.scale)
    }
    return a < b ? -1 : a > b ? 1 : 0
  }

  eq(v: DecimalInput): boolean {
    return this.cmp(v) === 0
  }

  gt(v: DecimalInput): boolean {
    return this.cmp(v) > 0
  }

  gte(v: DecimalInput): boolean {
    return this.cmp(v) >= 0
  }

  lt(v: DecimalInput): boolean {
    return this.cmp(v) < 0
  }

  lte(v: DecimalInput): boolean {
    return this.cmp(v) <= 0
  }

  toNumber(): number {
    if (this.nonFinite) {
      if (this.nonFinite === 'NaN') return NaN
      return this.nonFinite === 'Infinity' ? Infinity : -Infinity
    }
    if (this.n === 0n) return this.negZero ? -0 : 0
    if (this.scale === 0) return Number(this.n)
    if (this.scale <= 22 && this.n <= MAX_SAFE_INT && this.n >= -MAX_SAFE_INT) {
      return Number(this.n) / POW10_NUM[this.scale]!
    }
    return Number(this.toString())
  }

  toString(): string {
    if (this.nonFinite) return this.nonFinite
    const s = this.n.toString()
    if (this.scale === 0) return s
    const negative = s.charCodeAt(0) === 45
    const abs = negative ? s.slice(1) : s
    const sign = negative ? '-' : ''
    if (abs.length <= this.scale) {
      return sign + '0.' + '0'.repeat(this.scale - abs.length) + abs
    }
    const intLen = abs.length - this.scale
    return sign + abs.slice(0, intLen) + '.' + abs.slice(intLen)
  }

  valueOf(): number {
    return this.toNumber()
  }

  toFixed(precision?: number | { minPrecision?: number; maxPrecision?: number }): string {
    if (precision === undefined) return this.toString()
    return formatFixedString(this.toString(), precision)
  }

  currency(currencyType: CurrencyType, config?: CurrencyConfig | number): string {
    return formatCurrencyString(this.toString(), currencyType, config)
  }
}

/**
 * 累加多个十进制数（内部使用，减少中间对象与去尾零次数）
 * @param values 参与计算的数
 * @param subtractRest 是否用第一个数依次减去其余数
 */
export function sumDecimalValues(values: DecimalInput[], subtractRest = false): Decimal {
  let accN = 0n
  let accScale = 0
  let accSpecial: NonFinite | null = null
  let accNegZero = false
  let hasAcc = false

  for (let i = 0; i < values.length; i++) {
    const raw = values[i]
    if (raw === undefined) continue
    const d = raw instanceof Decimal ? raw : new Decimal(raw)
    const subtract = subtractRest && i > 0

    if (!hasAcc) {
      hasAcc = true
      accSpecial = d.nonFinite
      if (accSpecial) {
        accNegZero = false
      } else {
        accN = subtract ? -d.n : d.n
        accScale = d.scale
        accNegZero = d.negZero
      }
      continue
    }

    if (accSpecial || d.nonFinite) {
      const accDecimal = accSpecial
        ? createSpecialDecimal(accSpecial)
        : createFiniteDecimal(accN, accScale, accNegZero)
      const res = subtract ? accDecimal.minus(d) : accDecimal.plus(d)
      if (res.nonFinite) {
        accSpecial = res.nonFinite
        accN = 0n
        accScale = 0
        accNegZero = false
      } else {
        accSpecial = null
        accN = res.n
        accScale = res.scale
        accNegZero = res.negZero
      }
      continue
    }

    const termN = subtract ? -d.n : d.n
    if (d.scale > accScale) {
      accN = accN * pow10BigInt(d.scale - accScale) + termN
      accScale = d.scale
    } else if (d.scale < accScale) {
      accN += termN * pow10BigInt(accScale - d.scale)
    } else {
      accN += termN
    }
  }

  if (!hasAcc) return new Decimal(0)
  if (accSpecial) return createSpecialDecimal(accSpecial)
  return createFiniteDecimal(accN, accScale, accNegZero && accN === 0n)
}
