---
title: '@cat-kit/formatter 数据格式化库'
description: '无头、零 UI、跨框架的数据格式化库：静态字典（4 个数据类型 / 9 个预设）+ createFormatter 工厂 + 默认实例 formatter，支持自定义预设、自定义数据类型、label 覆盖三类不可变扩展，转换返回 string 或结构化对象，不产出 VNode / DOM。'
aliases: [cat-kit formatter, formatter 包, 数据格式化库, headless 格式化, 无头格式化]
keywords:
  [
    createFormatter,
    getPresetOptions,
    format,
    extend,
    builtinPresets,
    builtinDataTypes,
    预设,
    千分位,
    货币格式化,
    百分比格式化,
    日期格式化,
    表格格式化,
    label 覆盖,
    国际化,
    reviewStatus
  ]
---

# @cat-kit/formatter 数据格式化库

`@cat-kit/formatter`（当前版本 1.0.0）从包根导出格式化工厂 `createFormatter`、默认实例 `formatter` 与内置字典 `builtinDataTypes` / `builtinPresets`。数据类型与格式化预设都定义为静态字典条目；按数据类型查询预设是字典直查，按预设 + 配置转换值返回 `string` 或结构化对象，由下游自行渲染，不绑定任何 UI 框架。

## 安装

```bash
# npm
npm install @cat-kit/formatter
# pnpm
pnpm add @cat-kit/formatter
# bun
bun add @cat-kit/formatter
```

导入约束与运行时要求：

```ts
import { formatter } from '@cat-kit/formatter'

formatter.format('currency', 1234.5) // => '¥1,234.50'
```

- 只能从包根导入（`'@cat-kit/formatter'`）；包的 `exports` 字段没有子路径，`import from '@cat-kit/formatter/create-formatter'` 会导入失败。
- 仅支持 ESM：包为 `"type": "module"`，`exports` 只提供 `import` 条件，没有 `require` 条件。
- 无副作用：`"sideEffects": false`，未用到的导出可被打包器 tree-shaking 掉。
- 运行环境无特殊要求（纯逻辑，Browser / Node.js / Bun 通用）；数字与日期格式化复用 `@cat-kit/core` 的 `n` / `date` 原语，该依赖随包安装。

## 模块速查

| 模块             | 导出                                                                                        | 用途                                                                                                                                                                | 文档路径                        |
| ---------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| 格式化工厂与实例 | `createFormatter`、`formatter`（默认导出）、`Formatter`、`FormatterOptions`、`PresetOption` | 创建 / 扩展格式化实例：`getPresetOptions` 查选项、`format` 转换、`extend` 三类不可变扩展                                                                            | `packages/formatter/apis.md`    |
| 内置字典         | `builtinDataTypes`、`builtinPresets`、各预设配置类型                                        | 4 个数据类型（string / number / date / boolean）与 9 个预设（text / number / currency / percent / date / datetime / image / link / tags）的条目、默认配置与行为边界 | `packages/formatter/presets.md` |

按需求选择入口：

- 需要把值格式化为展示文本（千分位、货币、百分比、日期）：读 `packages/formatter/presets.md`，用默认实例的 `format`。
- 需要按数据类型拿预设选项列表（选择器组件）：读 `packages/formatter/apis.md` 的 `getPresetOptions`。
- 需要注入业务预设（如 reviewStatus）、自定义数据类型或覆盖 label 做国际化：读 `packages/formatter/apis.md` 的 `extend`。
- 需要渲染图片或链接列：`image` / `link` 预设返回结构化对象，行为见 `packages/formatter/presets.md`。

完整类型声明在 `packages/formatter/dist/index.d.ts`（包根导出汇总）。
