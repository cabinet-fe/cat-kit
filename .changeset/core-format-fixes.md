---
"@cat-kit/core": patch
---

修复数字与货币格式化的边界输出：`n(x).fixed` 与 `Decimal.toFixed` 支持任意位精度并自动展开科学计数法，`CNY` 对 `1e21` 等大数输出完整千分位，`NaN` / `±Infinity` 保留原样，舍入后为全零时不再输出负号。
