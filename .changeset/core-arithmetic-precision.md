---
"@cat-kit/core": patch
---

修复高精度运算的精度与边界行为：`$n.div` 在极小数与舍入场景保持精度，`$n.plus` 含 `NaN` 时返回 `NaN`，除数为 `0` / `-0` 时遵循 JS 有符号零语义返回 `±Infinity` 或 `NaN`。
