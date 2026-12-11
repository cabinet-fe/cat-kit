---
"@cat-kit/core": patch
---

修复 `TreeManager`、`Forest` 在同时传入 `createNode` 与自定义 `childrenKey`（非 `'children'`）时，遍历、查找、叶子与深度统计、可见系列方法全部读不到子孙节点的问题：`childrenKey` 只用于读取原始数据，构建出的节点子节点统一挂在 `children` 上。
