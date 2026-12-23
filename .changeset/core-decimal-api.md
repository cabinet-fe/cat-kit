---
"@cat-kit/core": minor
---

新增不可变链式高精度十进制数 `Decimal`（同时导出类型 `DecimalInput`）与 `$n.decimal(v)` 工厂：支持四则运算、`neg` / `abs`、比较运算，以及基于十进制字符串的 `toFixed` / `currency` 格式化；`$n.plus`、`$n.minus`、`$n.sum`、`$n.div` 支持 `Decimal` 入参，`$n.mul` 支持多个乘数连乘。同时导出 `CurrencyType` 类型。
