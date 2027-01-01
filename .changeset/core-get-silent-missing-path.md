---
"@cat-kit/core": patch
---

修复 `o(obj).get` 读取缺失的嵌套路径时向控制台输出警告的问题：中间节点为 `null` / `undefined` 时与单段路径一致，静默返回 `undefined`。
