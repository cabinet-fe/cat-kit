# 数据结构

## 介绍

本页介绍 `@cat-kit/core` 的树与森林数据结构能力，适用于菜单、组织架构、评论树等层级数据处理。

## 快速使用

```typescript
import { dfs, TreeNode, TreeManager, Forest } from '@cat-kit/core'

dfs({ id: 1, children: [{ id: 2 }] }, (node) => console.log(node.id))

const root = new TreeNode({ id: 1 }, 0, 0)
const manager = new TreeManager({ id: 1, children: [{ id: 2 }] })
const forest = new Forest({ data: [{ id: 1 }, { id: 2 }] })

console.log(root.isLeaf, manager.flatten().length, forest.size)
```

子节点字段不是 `children` 时，用 `childrenKey` 指定原始数据上的字段名。传入 `createNode` 时，构建出的节点子节点统一挂在 `children` 上，遍历、查找与可见系列方法都按节点的 `children` 读取：

```typescript
import { Forest, ForestNode } from '@cat-kit/core'

const forest = new Forest({
  data: [{ id: 1, sub: [{ id: 2 }] }],
  childrenKey: 'sub',
  createNode: (data, index, depth, forest, parent) =>
    new ForestNode(data, index, depth, forest, parent)
})

forest.size // 2
forest.flatten().map((n) => n.data.id) // [1, 2]
```

## API参考

本节按模块列出 API 签名、参数、返回值与使用示例。
