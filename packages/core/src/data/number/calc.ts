/**
 * 表达式计算引擎
 * 支持四则运算、括号与一元正负号，使用 Decimal 保证中间精度
 */

import { Decimal, POW10_NUM, sumDecimalValues, type DecimalInput } from './decimal'

/** 词法单元类型 */
type TokenType = 'NUMBER' | 'OP' | 'UNARY' | 'LPAREN' | 'RPAREN'

/** 词法单元 */
type Token = { type: TokenType; value: string }

/** 是否为数字字符 */
function isDigit(code: number): boolean {
  return code >= 48 && code <= 57
}

/**
 * 从字符串中读取一个数字（支持小数、科学计数法）
 */
function readNumber(source: string, start: number): { value: string; next: number } {
  const len = source.length
  let i = start
  let sawDigit = false

  while (i < len && isDigit(source.charCodeAt(i))) {
    sawDigit = true
    i++
  }

  if (i < len && source.charCodeAt(i) === 46) {
    i++
    while (i < len && isDigit(source.charCodeAt(i))) {
      sawDigit = true
      i++
    }
  }

  if (!sawDigit) {
    throw new Error(`Invalid number format: ${source.slice(start, i + 1)}`)
  }

  if (i < len) {
    const code = source.charCodeAt(i)
    if (code === 101 || code === 69) {
      i++
      if (i < len) {
        const sign = source.charCodeAt(i)
        if (sign === 43 || sign === 45) i++
      }
      const expStart = i
      while (i < len && isDigit(source.charCodeAt(i))) i++
      if (i === expStart) {
        throw new Error(`Invalid number format: ${source.slice(start, i)}`)
      }
    }
  }

  if (i < len) {
    const code = source.charCodeAt(i)
    if (code === 46 || code === 101 || code === 69) {
      throw new Error(`Invalid number format: ${source.slice(start, i + 1)}`)
    }
  }

  return { value: source.slice(start, i), next: i }
}

/**
 * 将表达式字符串转换为词法单元数组
 */
function tokenize(expr: string): Token[] {
  const tokens: Token[] = []
  const len = expr.length
  let i = 0

  while (i < len) {
    const code = expr.charCodeAt(i)
    if (code === 32 || (code >= 9 && code <= 13)) {
      i++
      continue
    }

    const prev = tokens.length > 0 ? tokens[tokens.length - 1]! : undefined
    const isUnary = !prev || prev.type === 'OP' || prev.type === 'UNARY' || prev.type === 'LPAREN'

    if (code === 43 || code === 45) {
      tokens.push({ type: isUnary ? 'UNARY' : 'OP', value: expr[i]! })
      i++
      continue
    }

    if (isDigit(code) || code === 46) {
      const { value, next } = readNumber(expr, i)
      tokens.push({ type: 'NUMBER', value })
      i = next
      continue
    }

    if (code === 42 || code === 47) {
      tokens.push({ type: 'OP', value: expr[i]! })
      i++
      continue
    }

    if (code === 40) {
      tokens.push({ type: 'LPAREN', value: '(' })
      i++
      continue
    }

    if (code === 41) {
      tokens.push({ type: 'RPAREN', value: ')' })
      i++
      continue
    }

    throw new Error(`Unexpected character: ${expr[i]}`)
  }

  return tokens
}

/** 运算符优先级 */
const PRECEDENCE: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, 'u+': 3, 'u-': 3 }

/**
 * 使用双栈法解析并计算词法单元数组
 */
function parse(tokens: Token[]): Decimal {
  const values: Decimal[] = []
  const ops: string[] = []

  function applyOp() {
    const op = ops.pop()
    if (!op) {
      throw new Error('Invalid expression: missing operator')
    }

    if (op === 'u+') {
      const a = values.pop()
      if (!a) throw new Error('Invalid expression: insufficient operands')
      values.push(a)
      return
    }

    if (op === 'u-') {
      const a = values.pop()
      if (!a) throw new Error('Invalid expression: insufficient operands')
      values.push(a.neg())
      return
    }

    const b = values.pop()
    const a = values.pop()
    if (!a || !b) {
      throw new Error('Invalid expression: insufficient operands')
    }

    let res: Decimal
    switch (op) {
      case '+':
        res = a.plus(b)
        break
      case '-':
        res = a.minus(b)
        break
      case '*':
        res = a.mul(b)
        break
      case '/':
        res = a.div(b)
        break
      default:
        throw new Error(`Invalid operator: ${op}`)
    }
    values.push(res)
  }

  for (const token of tokens) {
    if (token.type === 'NUMBER') {
      values.push(new Decimal(token.value))
    } else if (token.type === 'LPAREN') {
      ops.push(token.value)
    } else if (token.type === 'RPAREN') {
      while (ops.length && ops[ops.length - 1] !== '(') {
        applyOp()
      }
      if (!ops.length) {
        throw new Error('Invalid expression: mismatched parentheses')
      }
      ops.pop() // pop '('
    } else {
      const opValue = token.type === 'UNARY' ? 'u' + token.value : token.value
      const currentPrecedence = PRECEDENCE[opValue]!
      const rightAssociative = token.type === 'UNARY'

      while (ops.length && ops[ops.length - 1] !== '(') {
        const top = ops[ops.length - 1]!
        const topPrecedence = PRECEDENCE[top]!
        if (
          rightAssociative ? topPrecedence > currentPrecedence : topPrecedence >= currentPrecedence
        ) {
          applyOp()
        } else {
          break
        }
      }
      ops.push(opValue)
    }
  }

  while (ops.length) {
    if (ops[ops.length - 1] === '(') {
      throw new Error('Invalid expression: mismatched parentheses')
    }
    applyOp()
  }

  if (values.length !== 1) {
    throw new Error('Invalid expression: residual values')
  }

  return values[0]!
}

// --- 安全整数快路径 ---

/** 判断 number 是否可精确表示为不超过 15 位小数的十进制数，返回小数位数，失败返回 -1 */
function decimalScaleOf(x: number): number {
  if (!Number.isFinite(x)) return -1
  if (Number.isInteger(x)) return Number.isSafeInteger(x) ? 0 : -1

  for (let s = 1; s <= 15; s++) {
    const p = POW10_NUM[s]!
    const scaled = x * p
    if (!Number.isFinite(scaled)) return -1
    const rounded = Math.round(scaled)
    if (Number.isSafeInteger(rounded) && rounded / p === x) return s
  }
  return -1
}

/** 将 number 转为缩放后的安全整数与小数位数 */
function toScaledNumber(x: number): { int: number; scale: number } | null {
  const scale = decimalScaleOf(x)
  if (scale < 0) return null
  return { int: scale === 0 ? x : Math.round(x * POW10_NUM[scale]!), scale }
}

/** 多个 number 的累加/累减快路径，失败返回 null */
function trySumFast(numbers: DecimalInput[], subtract: boolean): number | null {
  const len = numbers.length
  let maxScale = 0
  for (let i = 0; i < len; i++) {
    const value = numbers[i]
    if (typeof value !== 'number') return null
    const scale = decimalScaleOf(value)
    if (scale < 0) return null
    if (scale > maxScale) maxScale = scale
  }

  const p = POW10_NUM[maxScale]!
  let total = 0
  for (let i = 0; i < len; i++) {
    const value = numbers[i] as number
    const aligned = maxScale === 0 ? value : Math.round(value * p)
    if (!Number.isSafeInteger(aligned)) return null
    if (maxScale > 0 && aligned / p !== value) return null
    const next = subtract && i > 0 ? total - aligned : total + aligned
    if (!Number.isSafeInteger(next)) return null
    total = next
  }
  return maxScale === 0 ? total : total / p
}

/** 多个 number 的连乘快路径，失败返回 null */
function tryMultiplyManyFast(numbers: DecimalInput[]): number | null {
  let accInt = 1
  let accScale = 0

  for (let i = 0; i < numbers.length; i++) {
    const value = numbers[i]
    if (typeof value !== 'number') return null
    const scaled = toScaledNumber(value)
    if (!scaled) return null
    const nextInt = accInt * scaled.int
    if (!Number.isSafeInteger(nextInt)) return null
    const nextScale = accScale + scaled.scale
    if (nextScale > 22) return null
    accInt = nextInt
    accScale = nextScale
  }

  return accScale === 0 ? accInt : accInt / POW10_NUM[accScale]!
}

/** 除法快路径，失败返回 null */
function tryDivideFast(a: number, b: number): number | null {
  const da = toScaledNumber(a)
  if (!da) return null
  const db = toScaledNumber(b)
  if (!db || db.int === 0) return null

  if (da.scale === db.scale) return da.int / db.int
  if (da.scale > db.scale) {
    const denom = db.int * POW10_NUM[da.scale - db.scale]!
    if (!Number.isSafeInteger(denom) || denom === 0) return null
    return da.int / denom
  }
  const numerator = da.int * POW10_NUM[db.scale - da.scale]!
  if (!Number.isSafeInteger(numerator)) return null
  return numerator / db.int
}

/**
 * 计算表达式
 * @param expr 表达式字符串, 如 '1 + 3 * (4 / 2)'
 * @throws {Error} 如果表达式为空或格式非法
 */
export function calc(expr: string): number {
  const trimmed = expr.trim()
  if (!trimmed) {
    throw new Error('Empty expression')
  }
  const tokens = tokenize(trimmed)
  return parse(tokens).toNumber()
}

/**
 * 依次相加 (解决浮点数精度问题)
 * @param numbers 数字列表，支持 number、string 或 Decimal
 * @returns 相加结果
 * @example plusMany(0.1, 0.2) // 0.3
 */
export function plusMany(...numbers: DecimalInput[]): number {
  if (numbers.length === 0) return 0
  const fast = trySumFast(numbers, false)
  if (fast !== null) return fast
  return sumDecimalValues(numbers, false).toNumber()
}

/**
 * 依次相减 (解决浮点数精度问题)
 * @param numbers 数字列表，支持 number、string 或 Decimal
 * @returns 相减结果
 * @example minusMany(1.0, 0.9) // 0.1
 */
export function minusMany(...numbers: DecimalInput[]): number {
  if (numbers.length === 0) return 0
  const fast = trySumFast(numbers, true)
  if (fast !== null) return fast
  return sumDecimalValues(numbers, true).toNumber()
}

/**
 * 多数相乘 (解决浮点数精度问题)
 * @param a 数字1
 * @param b 数字2
 * @param rest 其余乘数
 * @returns 相乘结果
 * @example multiply(19.9, 100) // 1990
 */
export function multiply(a: DecimalInput, b: DecimalInput, ...rest: DecimalInput[]): number {
  const all = rest.length === 0 ? [a, b] : [a, b, ...rest]
  const fast = tryMultiplyManyFast(all)
  if (fast !== null) return fast
  let result = new Decimal(a).mul(b)
  for (let i = 0; i < rest.length; i++) {
    result = result.mul(rest[i]!)
  }
  return result.toNumber()
}

/**
 * 两数相除 (解决浮点数精度问题)
 * @param a 被除数
 * @param b 除数
 * @returns 相除结果
 * @example divide(0.3, 0.1) // 3
 */
export function divide(a: DecimalInput, b: DecimalInput): number {
  if (typeof a === 'number' && typeof b === 'number') {
    if (b === 0) return a / b
    const fast = tryDivideFast(a, b)
    if (fast !== null) return fast
  }
  return new Decimal(a).div(b).toNumber()
}
