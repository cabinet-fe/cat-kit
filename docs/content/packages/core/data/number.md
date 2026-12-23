---
title: 数字操作
sidebarOrder: 50
---

# 数字操作

## 介绍

提供货币格式化、精确小数、范围限制、高精度四则运算与链式高精度 `Decimal` 运算。`n()` 用于链式数字格式化与范围限制，`$n` 与 `Decimal` 提供安全整数快路径和基于 `BigInt` 的高精度计算。

## 快速使用

```typescript
import { n, $n, Decimal } from '@cat-kit/core'

// 货币格式化
n(1234567.89).currency('CNY', 2) // '1,234,567.89'

// 精确小数
n(3.14159).fixed(2) // '3.14'

// 高精度运算
$n.plus(0.1, 0.2) // 0.3
$n.calc('1 + 2 * (3 + 4)') // 15

// 链式高精度运算（中间不退回 number）
$n.decimal(100).div(3).mul(2).toFixed(2) // '66.67'
new Decimal('1234567890123456.1').plus('0.1').toString() // '1234567890123456.2'
```

## API参考

### 货币格式化

```typescript
import { n } from '@cat-kit/core'

const amount = n(1234567.89)

// 格式化为人民币
amount.currency('CNY', 2) // '1,234,567.89'

// 格式化为中文大写金额
amount.currency('CNY_HAN', 2)
// '壹佰贰拾叁万肆仟伍佰陆拾柒元捌角玖分'
```

### 精确小数

```typescript
import { n } from '@cat-kit/core'

const num = n(3.14159)

// 精确到指定小数位
num.fixed(2) // '3.14'
num.fixed(0) // '3'
```

### 范围限制

```typescript
import { n } from '@cat-kit/core'

n(120).range(0, 100) // 100
n(-5).range(0, 10) // 0
n(5).range(0, 10) // 5

n(10).max(5) // 5
n(1).min(5) // 5
```

### 高精度运算

`$n` 提供高精度四则运算与表达式计算，支持 `number`、`string` 或 `Decimal` 入参；常规安全整数范围内的数字自动走安全整数快路径，大数与高精度场景自动回退 `BigInt`。

```typescript
import { $n } from '@cat-kit/core'

// 基础精确运算（解决浮点数精度问题）
$n.plus(0.1, 0.2) // 0.3
$n.minus(1.0, 0.9) // 0.1
$n.mul(19.9, 100) // 1990
$n.mul(0.1, 0.2, 0.3) // 0.006（支持多参数连乘）
$n.div(0.3, 0.1) // 3

// 支持字符串入参，保持大数精度
$n.plus('1234567890123456.1', '0.1')
// 1234567890123456.2

// 表达式计算（中间步骤保持 Decimal 精度）
$n.calc('1 + 2 * (3 + 4)') // 15
$n.calc('1 / 3 * 3') // 1
$n.calc('2 * -(1 + 2)') // -6
```

### 链式高精度计算（`Decimal`）

多步连续运算或超长小数/大数需要保持完整精度时，可使用 `$n.decimal()` 或 `new Decimal()`。所有运算方法均不可变，返回新 `Decimal` 实例，可直接调用 `toFixed` / `currency` 按十进制字符串格式化。

```typescript
import { $n, Decimal } from '@cat-kit/core'

// 链式四则与格式化
const payable = $n
  .decimal('199.99')
  .mul(3)
  .mul('0.85')
  .minus('10')

payable.toString() // '499.9745'
payable.toFixed(2) // '499.97'
payable.currency('CNY', 2) // '499.97'
payable.currency('CNY_HAN', 2) // '肆佰玖拾玖元玖角柒分'

// 比较与单目运算
const d = new Decimal('-12.30')
d.abs().toString() // '12.3'
d.neg().eq('12.3') // true
d.lt(0) // true
```

## 交互演示

### 表达式计算

::: demo core/number-calc-demo.vue
:::

### 数字格式化

::: demo core/number-format-demo.vue
:::
