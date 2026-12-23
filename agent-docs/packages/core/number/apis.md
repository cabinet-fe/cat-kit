---
title: "n、$n 与 Decimal 数值 API"
description: "@cat-kit/core 数值 API：Decimal 不可变链式高精度类，$n 高精度四则运算、多参连乘与表达式求值 calc，n() 货币格式化（CNY / CNY_HAN）、fixed 精度与 range 限制的完整签名、抛错与约束。"
aliases: [数值 API, 高精度计算 API, 货币格式化 API, decimal API, Decimal 类, 链式高精度]
keywords: [n, $n, Num, Decimal, DecimalInput, decimal, plus, minus, mul, div, sum, calc, formatter, currency, CNY, CNY_HAN, CurrencyType, fixed, toFixed, range, 浮点精度, 表达式求值, 千分位]
---

# n、$n 与 Decimal 数值 API

`@cat-kit/core` 导出工厂函数 `n(number): Num`、高精度类 `Decimal` 与工具集 `$n`。`$n` 运算函数与 `Decimal` 均接受 `DecimalInput`（`number | string | Decimal`）；`$n` 返回 JS `number`，`Decimal` 与 `$n.decimal()` 保持全程高精度并支持不可变链式运算及十进制字符串格式化。`Decimal` 对非法字符串抛 `Error`，`calc` 对空表达式与非法语法抛 `Error`，其余函数不抛错。

## 快速上手

```ts
import { $n, Decimal, n } from '@cat-kit/core'

console.log($n.plus(0.1, 0.2)) // => 0.3
console.log($n.calc('1 / 3 * 3')) // => 1
console.log($n.decimal(100).div(3).mul(2).toFixed(2)) // => '66.67'
console.log(new Decimal('1234567890123456.1').plus('0.1').currency('CNY', 2)) // => '1,234,567,890,123,456.20'
console.log(n(1234.56).currency('CNY')) // => '1,234.56'
console.log(n(1.2345).fixed(2)) // => '1.23'
```

## API 签名

```ts
/** 十进制输入类型 */
export type DecimalInput = number | string | Decimal

/** 货币类型 */
export type CurrencyType = 'CNY' | 'CNY_HAN'

/** 货币格式化配置 */
export type CurrencyConfig = {
  /** 保留小数位数（四舍五入） */
  precision?: number
  /** 最小小数位数（不足补 0） */
  minPrecision?: number
  /** 最大小数位数（超出四舍五入并去尾零） */
  maxPrecision?: number
}

/** 不可变高精度十进制数 */
export declare class Decimal {
  /** 整数尾数（已包含符号） */
  n: bigint
  /** 小数位数 */
  scale: number
  /** 非有限值类型；有限数为 null */
  nonFinite: 'NaN' | 'Infinity' | '-Infinity' | null
  /** 是否为负零（用于保留除零等符号语义） */
  negZero: boolean

  /** 解析 number、十进制/科学计数法字符串或 Decimal；非法字符串抛 Error */
  constructor(v: DecimalInput)
  /** 加法，返回新 Decimal */
  plus(v: DecimalInput): Decimal
  /** 减法，返回新 Decimal */
  minus(v: DecimalInput): Decimal
  /** 乘法，返回新 Decimal */
  mul(v: DecimalInput): Decimal
  /** 除法，返回新 Decimal；precision 默认 20（同时满足至少 precision 位小数与有效数字，末位四舍五入） */
  div(v: DecimalInput, precision?: number): Decimal
  /** 取反，返回新 Decimal */
  neg(): Decimal
  /** 绝对值，返回新 Decimal */
  abs(): Decimal
  /** 比较大小：小于返回 -1，相等返回 0，大于返回 1，含 NaN 返回 NaN */
  cmp(v: DecimalInput): number
  /** 相等判断（含 NaN 返回 false） */
  eq(v: DecimalInput): boolean
  /** 大于判断（含 NaN 返回 false） */
  gt(v: DecimalInput): boolean
  /** 大于等于判断（含 NaN 返回 false） */
  gte(v: DecimalInput): boolean
  /** 小于判断（含 NaN 返回 false） */
  lt(v: DecimalInput): boolean
  /** 小于等于判断（含 NaN 返回 false） */
  lte(v: DecimalInput): boolean
  /** 转为 JS number */
  toNumber(): number
  /** 转为不含科学计数法的十进制字符串；非有限数返回 'NaN' / 'Infinity' / '-Infinity' */
  toString(): string
  /** 等同 toNumber() */
  valueOf(): number
  /** 精确十进制字符串格式化；precision 缺省时等同 toString() */
  toFixed(precision?: number | { minPrecision?: number; maxPrecision?: number }): string
  /** 基于十进制字符串直接做货币格式化（不经由 number 截断） */
  currency(currencyType: CurrencyType, config?: CurrencyConfig | number): string
}

/** 包装数字为 Num 实例，链式格式化与范围限制 */
export function n(n: number): Num

export declare class Num {
  /** 数字转货币字符串 */
  currency(currencyType: CurrencyType, config?: CurrencyConfig | number): string
  /** 按精度处理小数并返回字符串；precision 缺省时返回展开科学计数法后的十进制字符串 */
  fixed(precision?: number | { minPrecision?: number; maxPrecision?: number }): string
  /** 从 1 到当前值逐次调用 fn（含端点）；返回自身 */
  each(fn: (n: number) => void): Num
  /** 把值限制在 [min, max] 区间并返回 number；min > max 时自动交换 */
  range(min: number, max: number): number
  /** 不超过 val */
  max(val: number): number
  /** 不小于 val */
  min(val: number): number
}

export const $n: {
  /** 创建 Intl.NumberFormat('zh-CN') 格式化器 */
  formatter(options: NumberFormatOptions): Intl.NumberFormat
  /** 创建高精度 Decimal 实例 */
  decimal(v: DecimalInput): Decimal
  /** 依次相加；无参返回 0 */
  plus(...numbers: DecimalInput[]): number
  /** 依次相减；无参返回 0 */
  minus(...numbers: DecimalInput[]): number
  /** 多数相乘（至少 2 参） */
  mul(num1: DecimalInput, num2: DecimalInput, ...rest: DecimalInput[]): number
  /** 两数相除；除数为 0 时按 JS 有符号零语义返回 ±Infinity / NaN */
  div(num1: DecimalInput, num2: DecimalInput): number
  /** 求和，同 plus */
  sum(...numbers: DecimalInput[]): number
  /** 计算四则表达式，如 '1 + 3 * (4 / 2)' */
  calc(expr: string): number
}

export interface NumberFormatOptions {
  /** 'decimal' 十进制 | 'currency' 货币 | 'percent' 百分比 */
  style?: 'decimal' | 'currency' | 'percent'
  /** style 为 currency 时默认 'CNY'；可选 'CNY' | 'USD' | 'JPY' | 'EUR' */
  currency?: 'CNY' | 'USD' | 'JPY' | 'EUR'
  /** 同时作为 maximum/minimumFractionDigits 的缺省值 */
  precision?: number
  maximumFractionDigits?: number
  minimumFractionDigits?: number
  /** 透传 Intl：'standard' | 'scientific' | 'engineering' | 'compact' */
  notation?: Intl.NumberFormatOptions['notation']
}
```

## 参数说明

### Decimal

| 参数 | 类型 | 默认 | 必填 | 约束 |
| --- | --- | --- | :---: | --- |
| `v`（构造器及运算/比较方法） | `DecimalInput`（`number \| string \| Decimal`） | — | 是 | 支持整数、小数、前导小数点（`.5` / `-.5` / `+.5`）、科学计数法（`1e-5` / `+1e-5` / `1.2E+3`）与非有限数（`NaN` / `±Infinity`）；空串或非法字符串抛 `Error(\`Invalid decimal: ${input}\`)` |
| `precision`（`div`） | `number` | `20` | 否 | 小于 0 按 0 处理；结果同时保证至少 `precision` 位小数与至少 `precision` 位有效数字，末位四舍五入 |
| `precision`（`toFixed`） | `number \| { minPrecision?, maxPrecision? }` | `undefined` | 否 | 缺省返回 `toString()`；支持任意位精度（纯字符串逐位进位，不受 15 位限制）；舍入后全零去掉负号 |
| `currencyType` / `config`（`currency`） | `CurrencyType` / `CurrencyConfig \| number` | `undefined` | 是 / 否 | 规则同 `Num.currency`，但直接处理十进制字符串，不经由 `number` 截断 |

### $n

| 参数 | 类型 | 默认 | 必填 | 约束 |
| --- | --- | --- | :---: | --- |
| `v`（`decimal`） | `DecimalInput` | — | 是 | 同 `new Decimal(v)` |
| `numbers`（`plus` / `minus` / `sum`） | `DecimalInput[]` | — | 是 | 变长；空参返回 `0`；支持 `number`、`string`、`Decimal` 混参；含 `NaN` 返回 `NaN` |
| `num1` / `num2` / `rest`（`mul`） | `DecimalInput` | — | 是（前 2 参） | 至少 2 参，支持多参数连乘 |
| `num1` / `num2`（`div`） | `DecimalInput` | — | 是 | 除数为 `0` 或 `-0` 时返回 `Infinity` / `-Infinity` / `NaN`，不抛错 |
| `expr`（`calc`） | `string` | — | 是 | 支持十进制数（含小数与 `e/E` 科学计数法）、`+ - * /`、括号、右结合高优先级一元 `±`（支持空白如 `- (1 + 2)` 与 `--1`）；空表达式抛 `Error('Empty expression')`；非法字符抛 `Error(\`Unexpected character: ${char}\`)`；非法数字格式抛 `Error(\`Invalid number format: ...\`)`；括号不配对抛 `Error('Invalid expression: mismatched parentheses')` |
| `options`（`formatter`） | `NumberFormatOptions` | `{}` | 否 | locale 固定 `zh-CN`；`precision` 缺省时 `Intl` 默认最多 3 位小数 |

### Num 方法

| 方法 | 参数 | 类型 | 默认 | 必填 | 约束 |
| --- | --- | --- | --- | :---: | --- |
| `currency` | `currencyType` | `'CNY' \| 'CNY_HAN'` | — | 是 | `CNY` 千分位分隔（展开科学计数法，非有限数返回 `'NaN'` / `'Infinity'` / `'-Infinity'`）；`CNY_HAN` 人民币中文大写，整数部分超 15 位或非有限数返回 `''`，0 或舍入为 0 返回 `'零元整'`，无小数部分末尾带 `'整'` |
| `currency` | `config` | `CurrencyConfig \| number` | `{}` | 否 | 数字形式等价 `{ precision: n }`；`CNY_HAN` 仅 `precision` 生效且限制在 `0~4`（默认 `4`） |
| `fixed` | `precision` | `number \| { minPrecision?, maxPrecision? }` | `undefined` | 否 | 缺省返回展开科学计数法后的十进制字符串；数字形式按位纯字符串四舍五入；对象形式先按 `maxPrecision` 四舍五入去尾零、再按 `minPrecision` 补零；舍入后全零去掉负号 |
| `each` | `fn` | `(n: number) => void` | — | 是 | 从 1 遍历到当前值（含）；当前值小于 1 时不执行；返回 `Num` 自身 |
| `range` | `min` / `max` | `number` | — | 是 | `min > max` 自动交换后比较；返回 `number` |
| `max` / `min` | `val` | `number` | — | 是 | 返回 `number` |

## 方法与事件

- `Decimal`、`$n`、`Num` 全部方法均为同步函数。
- `Decimal` 所有算术与单目方法均不可变，返回新的 `Decimal` 实例；调用方安全复用原实例。
- `calc` 内部数值栈全程保留 `Decimal`，仅在最终返回时转一次 `number`，中间步骤不丢失精度（如 `$n.calc('1 / 3 * 3') === 1`）。
- `Num.fixed`、`Num.currency` 与 `Decimal.toFixed`、`Decimal.currency` 共用纯字符串十进制舍入与进位核心，自动展开科学计数法（如 `1e-7`、`1e21`）且不受 15 位小数限制。

## 典型示例

### 链式高精度计算与大数货币格式化

```ts
import { $n, Decimal } from '@cat-kit/core'

// 多步连续计算全程保持 Decimal 精度，仅在输出阶段格式化
const payable = $n.decimal('199.99').mul(3).mul('0.85').minus('10')
console.log(payable.toString()) // => '499.9745'
console.log(payable.toFixed(2)) // => '499.97'
console.log(payable.currency('CNY', 2)) // => '499.97'
console.log(payable.currency('CNY_HAN', 2)) // => '肆佰玖拾玖元玖角柒分'

// 超过安全整数的大数直接格式化，不经由 number 截断
const big = new Decimal('1234567890123456.1').plus('0.1')
console.log(big.toString()) // => '1234567890123456.2'
console.log(big.currency('CNY', 2)) // => '1,234,567,890,123,456.20'

// 比较与非法入参错误捕获
console.log(new Decimal('-12.3').abs().eq('12.3')) // => true
try {
  new Decimal('abc')
} catch (err) {
  console.log((err as Error).message) // => 'Invalid decimal: abc'
}
```

### 快捷精确运算与表达式求值

```ts
import { $n } from '@cat-kit/core'

console.log($n.plus(0.1, 0.2)) // => 0.3
console.log($n.minus(1.0, 0.9)) // => 0.1
console.log($n.mul(0.1, 0.2, 0.3)) // => 0.006（支持多参数连乘）
console.log($n.div(1, 1e21)) // => 1e-21

// 表达式求值：一元负号优先级高于乘除，中间计算保持 Decimal 精度
console.log($n.calc('2 * -(1 + 2)')) // => -6
console.log($n.calc('1 / 3 * 3')) // => 1
console.log($n.calc('1 / 0 + 1')) // => Infinity

try {
  $n.calc('1e2e3')
} catch (err) {
  console.log((err as Error).message) // => 'Invalid number format: 1e2e'
}
```

### 货币格式化、精度控制与范围限制

```ts
import { n } from '@cat-kit/core'

console.log(n(1.005).fixed(2)) // => '1.01'（十进制四舍五入；原生 (1.005).toFixed(2) 为 '1.00'）
console.log(n(1.23e-7).fixed(2)) // => '0.00'（自动展开科学计数法）
console.log(n(-0.001).fixed(2)) // => '0.00'（全零结果去掉负号）
console.log(n(1.2).fixed({ minPrecision: 2, maxPrecision: 3 })) // => '1.20'

console.log(n(1234).currency('CNY_HAN')) // => '壹仟贰佰叁拾肆元整'
console.log(n(1234.56).currency('CNY', 2)) // => '1,234.56'
console.log(n(150).range(0, 100)) // => 100
```

## 注意事项

> [!WARNING]
> - 选型规则：单次计算且接受 JS `number` 返回值时用 `$n.plus` / `$n.minus` / `$n.mul` / `$n.div` / `$n.calc`；多步连续计算、超过 `Number.MAX_SAFE_INTEGER` 的大数或需要精确字符串输出时必须用 `$n.decimal()` / `new Decimal()`。
> - `Decimal` 方法名是 `plus` / `minus` / `mul` / `div`（与 `$n` 一致），不是 `add` / `sub`。
> - `n(x).fixed(2)` 与 `Decimal.toFixed(2)` 均为十进制四舍五入（远离零），与原生 `Number.toFixed` 在 `1.005` 上不同（本库 `'1.01'`，原生 `'1.00'`）；舍入后为全零时不输出负号（如 `n(-0.001).fixed(2)` 为 `'0.00'`）。
> - `CNY_HAN` 对整数（无非零小数位）末尾必带 `'整'`（如 `n(1234).currency('CNY_HAN')` 为 `'壹仟贰佰叁拾肆元整'`）；舍入后为 0 返回 `'零元整'`。
> - `calc` 只支持数字字面量、四则运算、括号与一元 `±`，不支持变量、函数或 `%`；需要变量先把值拼进表达式或改用 `Decimal` 链式调用。
> - `$n.formatter` 的 locale 固定 `'zh-CN'`：USD 输出为 `US$1,234.50` 而非 `$1,234.50`。
