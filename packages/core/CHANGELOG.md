# @cat-kit/core

## 1.3.1

### Patch Changes

- ca9dfa1: 修复 `o(obj).get` 读取缺失的嵌套路径时向控制台输出警告的问题：中间节点为 `null` / `undefined` 时与单段路径一致，静默返回 `undefined`。

## 1.3.0

### Minor Changes

- 44b066f: 新增不可变链式高精度十进制数 `Decimal`（同时导出类型 `DecimalInput`）与 `$n.decimal(v)` 工厂：支持四则运算、`neg` / `abs`、比较运算，以及基于十进制字符串的 `toFixed` / `currency` 格式化；`$n.plus`、`$n.minus`、`$n.sum`、`$n.div` 支持 `Decimal` 入参，`$n.mul` 支持多个乘数连乘。同时导出 `CurrencyType` 类型。

### Patch Changes

- 44b066f: 修复高精度运算的精度与边界行为：`$n.div` 在极小数与舍入场景保持精度，`$n.plus` 含 `NaN` 时返回 `NaN`，除数为 `0` / `-0` 时遵循 JS 有符号零语义返回 `±Infinity` 或 `NaN`。
- 44b066f: 修复 `$n.calc` 对一元正负号的处理（支持 `2 * -(1 + 2)`、`--1` 等写法），并在中间计算中保持高精度（如 `1 / 3 * 3` 返回 `1`）；对残缺科学计数法、重复小数点等非法数字格式抛出错误。
- 44b066f: 修复数字与货币格式化的边界输出：`n(x).fixed` 与 `Decimal.toFixed` 支持任意位精度并自动展开科学计数法，`CNY` 对 `1e21` 等大数输出完整千分位，`NaN` / `±Infinity` 保留原样，舍入后为全零时不再输出负号。
- 6675dba: 修复跨端类型检查报错：

  - `@cat-kit/core`：修复在浏览器或 Node 端以源码方式引入时，`transform`、`env` 模块因引用未声明的 `Buffer`、`process`、`window`、`navigator` 全局而报类型错误。
  - `@cat-kit/fe`：修复 `Virtualizer` 调用 `writeScroll` 时传入可选 `behavior` 导致的类型错误。

## 1.2.2

### Patch Changes

- 68baad1: 修复 `TreeManager`、`Forest` 在同时传入 `createNode` 与自定义 `childrenKey`（非 `'children'`）时，遍历、查找、叶子与深度统计、可见系列方法全部读不到子孙节点的问题：`childrenKey` 只用于读取原始数据，构建出的节点子节点统一挂在 `children` 上。

## 1.2.1

### Patch Changes

- 52e4851: `copy` 用 Proxy 检测替代 Vue 私有标记，并修好回退路径的类型错误。

## 1.2.0

### Minor Changes

- 9b81c02: 新增通用 `copy`（structuredClone 快路径 + 兼容回退，Vue 响应式不抛错）。

  **破坏**：移除 `o().copy()`；旧 JSON 拷贝语义（丢函数、Date 变字符串、不能循环引用）不再提供。

## 1.1.8

## 1.1.7

## 1.1.6

### Patch Changes

- **@cat-kit/http**（破坏性重命名，按 patch 发布）：`HTTPResponse.data` 重命名为 `body`，调用方需将访问 `data` 的代码改为 `body`。

  **@cat-kit/core**：`$str.joinUrlPath` 过滤空路径段，修复 base URL 为空字符串时产生多余 `/` 的问题。

## 1.1.5

### Patch Changes

- 7a04cb8: feat(data): CatObject.get() 方法参数支持 string[] 数组形式，调用方可使用路径段数组代替点分隔字符串

## 1.1.4

### Patch Changes

- 6f26bd7: fix(data): merge 方法不再跳过源对象的空值，确保 null/undefined/空字符串等从源对象覆盖到目标对象

## 1.1.3

## 1.1.2

### Patch Changes

- 5a18a14: 增强 number 工具

## 1.1.1

## 1.1.0

## 1.0.7

## 1.0.6

## 1.0.5

### Patch Changes

- 407e248: 更新包构建

## 1.0.4

### Patch Changes

- 2ad5b2e: 修复 workspace 依赖发布问题

## 1.0.3
