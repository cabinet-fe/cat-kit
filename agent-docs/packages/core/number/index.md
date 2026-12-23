---
title: "数值计算与格式化模块（n / $n / Decimal）"
description: "@cat-kit/core 的 number 模块：Decimal 不可变链式高精度十进制数类，$n 高精度四则运算、求和、表达式求值与 decimal 工厂，n() 货币格式化（含人民币中文大写）、精度控制、范围限制与遍历。"
aliases: [数字模块, 数值模块, 高精度计算模块, Decimal 模块]
keywords: [n, $n, Num, Decimal, DecimalInput, decimal, plus, minus, mul, div, sum, calc, currency, fixed, range, 浮点精度, 高精度计算, 链式计算, 货币格式化, 人民币大写]
---

# 数值计算与格式化模块（n / $n / Decimal）

`number` 模块从 `@cat-kit/core` 导出 `$n`、`Decimal` 与 `n()`：`Decimal` 提供不可变链式高精度十进制四则、单目运算、比较以及直接基于十进制字符串的 `toFixed` / `currency` 格式化；`$n` 提供高精度四则运算（`plus` / `minus` / `mul` / `div`）、求和 `sum`、表达式求值 `calc`、`decimal` 工厂与 `Intl` 格式化器工厂 `formatter`；`n()` 把数字包装为 `Num` 实例，链式完成货币格式化（`CNY` 千分位、`CNY_HAN` 人民币中文大写）、精度截取（`fixed`）、范围限制（`range` / `max` / `min`）与遍历（`each`）。

## 安装

```bash
bun add @cat-kit/core
```

```bash
npm install @cat-kit/core
```

```ts
import { $n, Decimal, n } from '@cat-kit/core'
```

## 模块速查

| 导出 | 说明 | 文档 |
| --- | --- | --- |
| `n` | 包装数字为 `Num`：`currency`、`fixed`、`each`、`range`、`max`、`min` | `packages/core/number/apis.md` |
| `$n` | 数字工具集：`decimal`、`plus`、`minus`、`mul`、`div`、`sum`、`calc`、`formatter` | `packages/core/number/apis.md` |
| `Decimal` | 不可变链式高精度十进制数类：`plus`、`minus`、`mul`、`div`、`neg`、`abs`、`cmp`、`eq`、`gt`、`gte`、`lt`、`lte`、`toNumber`、`toString`、`valueOf`、`toFixed`、`currency` | `packages/core/number/apis.md` |

类型导出：`Num`（类类型）、`DecimalInput`（`number | string | Decimal`）、`CurrencyType`（`'CNY' | 'CNY_HAN'`）、`CurrencyConfig`（货币格式化配置）、`NumberFormatOptions`（`formatter` 选项）。内部 `toFixed` / `formatCurrency` 未导出，通过 `n()`、`Decimal` 或 `$n` 使用。
