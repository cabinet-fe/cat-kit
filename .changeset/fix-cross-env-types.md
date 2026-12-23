---
"@cat-kit/core": patch
"@cat-kit/fe": patch
---

修复跨端类型检查报错：

- `@cat-kit/core`：修复在浏览器或 Node 端以源码方式引入时，`transform`、`env` 模块因引用未声明的 `Buffer`、`process`、`window`、`navigator` 全局而报类型错误。
- `@cat-kit/fe`：修复 `Virtualizer` 调用 `writeScroll` 时传入可选 `behavior` 导致的类型错误。
