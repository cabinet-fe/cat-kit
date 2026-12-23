/**
 * 数字格式化工具
 * 提供 toFixed、货币格式化（CNY / CNY_HAN）等功能
 */

/** 货币类型 */
export type CurrencyType = 'CNY' | 'CNY_HAN'

/** 货币格式化配置 */
export type CurrencyConfig = {
  /** 保留小数位数 */
  precision?: number
  /** 最小小数位数 */
  minPrecision?: number
  /** 最大小数位数 */
  maxPrecision?: number
}

/**
 * 小数部分处理结果
 * [decimalPart, roundUp]
 * decimalPart: 处理后的小数部分字符串
 * roundUp: 是否需要进位
 */
type DecimalResult = [decimalPart: string, roundUp: boolean]

/** 展开科学计数法为普通十进制字符串 */
function expandScientific(s: string): string {
  const lower = s.indexOf('e')
  const upper = s.indexOf('E')
  const eIndex = lower === -1 ? upper : upper === -1 ? lower : Math.min(lower, upper)
  if (eIndex === -1) return s

  const mantissa = s.slice(0, eIndex)
  const exp = Number(s.slice(eIndex + 1))
  if (!Number.isFinite(exp)) return s

  let sign = ''
  let m = mantissa
  if (m.charCodeAt(0) === 45) {
    sign = '-'
    m = m.slice(1)
  } else if (m.charCodeAt(0) === 43) {
    m = m.slice(1)
  }

  const dotIndex = m.indexOf('.')
  const intPart = dotIndex === -1 ? m : m.slice(0, dotIndex)
  const decPart = dotIndex === -1 ? '' : m.slice(dotIndex + 1)
  const digits = intPart + decPart
  const newScale = decPart.length - exp

  if (newScale <= 0) return sign + digits + '0'.repeat(-newScale)
  if (digits.length > newScale) {
    const cut = digits.length - newScale
    return sign + digits.slice(0, cut) + '.' + digits.slice(cut)
  }
  return sign + '0.' + '0'.repeat(newScale - digits.length) + digits
}

/** 是否为非有限数字符串 */
function isNonFiniteString(s: string): boolean {
  return s === 'NaN' || s === 'Infinity' || s === '-Infinity'
}

/** 归一化十进制字符串：去空白、展开科学计数法 */
function normalizeDecimalString(value: string): string {
  const s = value.trim()
  if (s === 'NaN' || s === 'Infinity' || s === '-Infinity' || s === '+Infinity') {
    return s === '+Infinity' ? 'Infinity' : s
  }
  return expandScientific(s)
}

/** 将数字转为十进制字符串（保留非有限值） */
function numberToDecimalString(v: number): string {
  if (Number.isNaN(v)) return 'NaN'
  if (!Number.isFinite(v)) return v > 0 ? 'Infinity' : '-Infinity'
  return String(v)
}

/** 拆分十进制字符串 */
function splitDecimalString(s: string): { negative: boolean; intPart: string; decPart: string } {
  let negative = false
  let i = 0
  const head = s.charCodeAt(0)
  if (head === 45) {
    negative = true
    i = 1
  } else if (head === 43) {
    i = 1
  }

  const dotIndex = s.indexOf('.', i)
  let intPart = dotIndex === -1 ? s.slice(i) : s.slice(i, dotIndex)
  const decPart = dotIndex === -1 ? '' : s.slice(dotIndex + 1)
  if (!intPart) intPart = '0'

  let start = 0
  while (start < intPart.length - 1 && intPart.charCodeAt(start) === 48) start++
  if (start > 0) intPart = intPart.slice(start)

  return { negative, intPart, decPart }
}

/** 判断数字字符串是否全为 0 */
function isAllZero(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) !== 48) return false
  }
  return true
}

/** 整数部分加一（纯字符串进位） */
function incrementDigits(intPart: string): string {
  const chars = intPart.split('')
  let i = chars.length - 1
  while (i >= 0 && chars[i] === '9') {
    chars[i] = '0'
    i--
  }
  if (i < 0) return '1' + chars.join('')
  chars[i] = String.fromCharCode(chars[i]!.charCodeAt(0) + 1)
  return chars.join('')
}

/**
 * 按指定精度对小数部分进行四舍五入（纯字符串逐位处理）
 */
function roundDecimalPart(raw: string, precision: number): DecimalResult {
  if (precision <= 0) {
    return ['', raw.length > 0 && raw.charCodeAt(0) >= 53]
  }
  if (raw.length < precision) {
    return [raw.padEnd(precision, '0'), false]
  }
  if (raw.length === precision) {
    return [raw, false]
  }

  const roundUp = raw.charCodeAt(precision) >= 53
  if (!roundUp) return [raw.slice(0, precision), false]

  const chars = raw.slice(0, precision).split('')
  let i = precision - 1
  while (i >= 0 && chars[i] === '9') {
    chars[i] = '0'
    i--
  }
  if (i < 0) return ['0'.repeat(precision), true]
  chars[i] = String.fromCharCode(chars[i]!.charCodeAt(0) + 1)
  return [chars.join(''), false]
}

/**
 * 按最小/最大精度裁剪小数部分
 */
function trimDecimalPart(
  raw: string,
  config?: { minPrecision?: number; maxPrecision?: number }
): DecimalResult {
  let roundUp = false
  if (!config) return [raw, roundUp]

  const { minPrecision, maxPrecision } = config

  if (maxPrecision !== undefined && raw.length > maxPrecision) {
    ;[raw, roundUp] = roundDecimalPart(raw, maxPrecision)
    // 移除尾部多余的零
    raw = raw.replace(/0+$/, '')
  }

  if (minPrecision !== undefined && raw.length < minPrecision) {
    raw = raw.padEnd(minPrecision, '0')
  }

  return [raw, roundUp]
}

/**
 * 根据配置处理小数部分
 */
function resolveDecimalPart(raw: string, config: CurrencyConfig): DecimalResult {
  const { precision, minPrecision, maxPrecision } = config

  if (precision !== undefined) {
    return roundDecimalPart(raw, precision)
  }

  return trimDecimalPart(raw, { maxPrecision, minPrecision })
}

/**
 * 对普通十进制字符串按精度格式化（共享格式化核心）
 */
export function formatFixedString(
  decimal: string,
  precision: number | { minPrecision?: number; maxPrecision?: number }
): string {
  const normalized = normalizeDecimalString(decimal)
  if (isNonFiniteString(normalized)) return normalized

  const { negative, intPart, decPart } = splitDecimalString(normalized)
  const [decimalPart, roundUp] = resolveDecimalPart(
    decPart,
    typeof precision === 'number' ? { precision } : precision
  )

  const intResult = roundUp ? incrementDigits(intPart) : intPart
  const isZero = isAllZero(intResult) && isAllZero(decimalPart)
  const sign = negative && !isZero ? '-' : ''
  return sign + intResult + (decimalPart ? '.' + decimalPart : '')
}

/**
 * 将数字格式化为指定精度的字符串
 * @param v 数字
 * @param precision 精度配置
 */
export function toFixed(
  v: number,
  precision?: number | { maxPrecision?: number; minPrecision?: number }
): string {
  const plain = normalizeDecimalString(numberToDecimalString(v))
  if (precision === undefined) return plain
  return formatFixedString(plain, precision)
}

/** 中文数字大写 */
const CN_UPPER_DIGITS = '零壹贰叁肆伍陆柒捌玖'
/** 中文数字整数单位基数 */
const CN_INT_RADICES = ['', '拾', '佰', '仟']
/** 中文数字整数单位 */
const CN_INT_UNITS = ['', '万', '亿', '兆']
/** 中文数字小数单位 */
const CN_DEC_UNITS = ['角', '分', '毫', '厘']

/** 人民币格式化（千分位分隔符） */
function formatCNY(decimal: string, config?: CurrencyConfig): string {
  if (isNonFiniteString(decimal)) return decimal

  const { negative, intPart, decPart } = splitDecimalString(decimal)
  const [decimalPart, roundUp] = resolveDecimalPart(decPart, config || {})
  const intResult = roundUp ? incrementDigits(intPart) : intPart
  const isZero = isAllZero(intResult) && isAllZero(decimalPart)
  const sign = negative && !isZero ? '-' : ''

  let grouped = ''
  for (let end = intResult.length; end > 0; end -= 3) {
    const start = end - 3 < 0 ? 0 : end - 3
    grouped = grouped ? intResult.slice(start, end) + ',' + grouped : intResult.slice(start, end)
  }

  return sign + grouped + (decimalPart ? '.' + decimalPart : '')
}

/** 人民币中文大写格式化 */
function formatCNYHan(decimal: string, config?: CurrencyConfig): string {
  if (isNonFiniteString(decimal)) return ''

  let precision = config?.precision !== undefined ? config.precision : 4
  if (precision > 4) precision = 4
  if (precision < 0) precision = 0

  const fixed = formatFixedString(decimal, precision)
  if (isNonFiniteString(fixed)) return ''

  const { negative, intPart, decPart } = splitDecimalString(fixed)
  if (isAllZero(intPart) && isAllZero(decPart)) return '零元整'
  // 超过最大值直接返回空字符串
  if (intPart.length > 15) return ''

  let result = ''
  let count = 0
  const intLen = intPart.length
  for (let i = 0; i < intLen; i++) {
    const digit = intPart.charCodeAt(i) - 48
    const p = intLen - i - 1
    const q = p / 4
    const m = p % 4
    if (digit === 0) {
      count++
    } else {
      // 处理连续的零
      if (count > 0) result += CN_UPPER_DIGITS[0]
      count = 0
      // 数字 + 单位 (拾佰仟)
      result += CN_UPPER_DIGITS[digit]! + CN_INT_RADICES[m]
    }
    // 添加大单位 (万, 亿, 兆), 每4位一组
    if (m === 0 && count < 4) {
      result += CN_INT_UNITS[q] ?? ''
    }
  }
  if (!result) result = CN_UPPER_DIGITS[0]!
  result = `${result}元`
  if (negative) result = `负${result}`

  let hasDecimal = false
  for (let i = 0; i < decPart.length; i++) {
    const digit = decPart.charCodeAt(i) - 48
    if (digit !== 0) {
      hasDecimal = true
      result += CN_UPPER_DIGITS[digit]! + CN_DEC_UNITS[i]
    }
  }
  if (!hasDecimal) result = `${result}整`
  return result
}

/**
 * 对普通十进制字符串格式化货币（共享格式化核心）
 */
export function formatCurrencyString(
  decimal: string,
  currencyType: CurrencyType,
  config?: CurrencyConfig | number
): string {
  const normalized = normalizeDecimalString(decimal)
  const resolved = typeof config === 'number' ? { precision: config } : config
  if (currencyType === 'CNY_HAN') return formatCNYHan(normalized, resolved)
  return formatCNY(normalized, resolved)
}

/**
 * 格式化数字为货币字符串
 * @param num 数字
 * @param currencyType 货币类型
 * @param config 配置
 */
export function formatCurrency(
  num: number,
  currencyType: CurrencyType,
  config?: CurrencyConfig
): string {
  return formatCurrencyString(numberToDecimalString(num), currencyType, config)
}
