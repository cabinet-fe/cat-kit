---
title: createFormatter 格式化工厂
description: 'createFormatter 基于静态字典生成格式化实例 Formatter：getPresetOptions 按数据类型直查预设选项，format 按预设 + 配置转换值，extend 注入自定义预设（如 reviewStatus）、自定义数据类型与 label 覆盖并返回新的不可变实例；默认导出 formatter 与无参 createFormatter() 行为一致。'
aliases: [Formatter 实例, formatter 默认实例, extend 扩展, 格式化工厂, 格式化实例]
keywords:
  [
    createFormatter,
    extend,
    getPresetOptions,
    format,
    FormatterOptions,
    PresetOption,
    LabelOverrides,
    DataTypeDictionary,
    PresetDictionary,
    自定义预设,
    自定义数据类型,
    label 覆盖,
    国际化,
    reviewStatus,
    未注册的预设,
    未注册的数据类型
  ]
---

# createFormatter 格式化工厂

`@cat-kit/formatter` 从包根导出工厂 `createFormatter(options?)` 与默认实例 `formatter`（默认导出，行为与无参 `createFormatter()` 一致）。实例基于数据类型 / 预设两本静态字典工作：`getPresetOptions(dataType)` 直查该类型可用的预设选项列表，`format(presetId, value, config?)` 把值转换为 `string` 或结构化对象，`extend(options)` 合并字典返回新的不可变实例。

## 快速上手

```ts
import { formatter } from '@cat-kit/formatter'

// 按数据类型拿预设选项列表（value / label / 默认 config），选择器组件直接消费
const options = formatter.getPresetOptions('number')
console.log(options)
// => [
//   { value: 'number', label: '数字', config: { precision: 2, separator: ',', prefix: '', suffix: '' } },
//   { value: 'currency', label: '货币', config: { precision: 2, separator: ',', prefix: '¥', suffix: '' } },
//   { value: 'percent', label: '百分比', config: { precision: 2, prefix: '', suffix: '%' } }
// ]

// 按预设 + 配置转换值；第三个参数覆盖默认配置的部分字段
console.log(formatter.format('currency', 1234.5)) // => '¥1,234.50'
console.log(formatter.format('number', 1234.5, { precision: 1, separator: '' })) // => '1234.5'

// 未选预设时按类型默认转换（null / undefined 输出空串）
console.log(formatter.dataTypes.boolean.defaultTransform(true)) // => '是'
```

## API 签名

```ts
import type {
  DataTypeDictionary,
  PresetDictionary,
  LabelOverrides,
  FormatterOptions,
  PresetOption,
  Formatter
} from '@cat-kit/formatter'

/** 数据类型字典：key 为数据类型 id，允许只声明部分 id；实例持有的字典不可变 */
type DataTypeDictionary = Readonly<Partial<Record<DataTypeId, DataTypeEntry>>>

/** 预设字典：key 为预设 id，允许只声明部分 id；实例持有的字典不可变 */
type PresetDictionary = Readonly<Partial<Record<PresetId, PresetEntry>>>

/** label 覆盖映射：按字典 id 覆盖条目的默认中文 label */
interface LabelOverrides {
  /** 覆盖预设 label，key 为预设 id */
  presets?: Readonly<Partial<Record<PresetId, string>>>
  /** 覆盖数据类型 label，key 为数据类型 id */
  dataTypes?: Readonly<Partial<Record<DataTypeId, string>>>
}

/** 工厂与 extend 共用的注入参数：三类扩展可同时注入 */
interface FormatterOptions {
  /** 注入自定义预设（如 reviewStatus 业务预设），同 id 覆盖内置条目 */
  presets?: PresetDictionary
  /** 注入自定义数据类型，同 id 覆盖内置条目 */
  dataTypes?: DataTypeDictionary
  /** 按 id 覆盖 label（默认中文，可换任意语言） */
  labels?: LabelOverrides
}

/** 预设选项：getPresetOptions 返回的条目 */
interface PresetOption {
  /** 预设 id */
  value: PresetId
  /** 预设 label（已应用覆盖） */
  label: string
  /** 预设默认配置参数 */
  config: PresetConfig
}

/** 格式化实例：字典的查询与转换入口 */
interface Formatter {
  /** 合并后的数据类型字典（不可变） */
  readonly dataTypes: DataTypeDictionary
  /** 合并后的预设字典（不可变） */
  readonly presets: PresetDictionary
  /** 按数据类型返回可配置的预设选项列表（含 label），字典直查 */
  getPresetOptions(dataType: DataTypeId): PresetOption[]
  /** 按预设 + 配置转换值：纯文本预设返回 string，渲染型预设返回结构化对象 */
  format(
    presetId: PresetId,
    value: unknown,
    config?: PresetConfig
  ): string | Record<string, unknown>
  /** 合并字典生成新的不可变字典并返回新实例，不修改本实例 */
  extend(options: FormatterOptions): Formatter
}

/** 工厂：基于内置字典生成实例，可选注入三类扩展 */
function createFormatter(options?: FormatterOptions): Formatter

/** 默认实例：与无参 createFormatter() 行为一致 */
declare const formatter: Formatter
export default formatter
```

`DataTypeId` / `PresetId` 为内置字面量与 `string & {}` 的联合：内置 id 保留补全提示，同时允许宿主扩展任意 id。条目类型 `DataTypeEntry` / `PresetEntry` 与全部预设配置类型的声明在 `packages/formatter/dist/types.d.ts` 与 `packages/formatter/dist/dictionary/presets/*.d.ts`，行为说明见 `packages/formatter/presets.md`。

## 参数说明

| 参数                             | 类型                 | 默认 | 必填 | 约束                                                                                                                                        |
| -------------------------------- | -------------------- | ---- | :--: | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`（`createFormatter`）   | `FormatterOptions`   | 无   |  否  | 三字段均可省略；省略时等价于无参调用                                                                                                        |
| `options.presets`                | `PresetDictionary`   | 无   |  否  | 条目需含 `label` / `config` / `transform`；同 id 覆盖内置条目                                                                               |
| `options.dataTypes`              | `DataTypeDictionary` | 无   |  否  | 条目需含 `label` / `presets` / `defaultTransform`；同 id 覆盖内置条目；`presets` 列表为该类型完整的预设 id 序列（覆盖内置类型时需完整重写） |
| `options.labels`                 | `LabelOverrides`     | 无   |  否  | 按 id 覆盖 label；未命中的 id 忽略，可先声明覆盖、后扩展对应条目                                                                            |
| `dataType`（`getPresetOptions`） | `DataTypeId`         | 无   |  是  | 必须是实例字典中已注册的数据类型 id，否则抛错                                                                                               |
| `presetId`（`format`）           | `PresetId`           | 无   |  是  | 必须是实例字典中已注册的预设 id，否则抛错                                                                                                   |
| `value`（`format`）              | `unknown`            | 无   |  是  | 任意值；空值与非法输入的输出见 `packages/formatter/presets.md`                                                                              |
| `config`（`format`）             | `PresetConfig`       | 无   |  否  | 覆盖预设默认配置的部分字段；显式传 `undefined` 的字段不覆盖默认值，预设未声明的字段被忽略                                                   |
| `options`（`extend`）            | `FormatterOptions`   | 无   |  是  | 与 `createFormatter` 的参数同构                                                                                                             |

## 方法与事件

三个方法全部同步，无事件与异步 API：

| 方法                               | 返回                                | 行为与抛错                                                                                                                                                                                                                  |
| ---------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getPresetOptions(dataType)`       | `PresetOption[]`                    | 字典直查：按类型条目静态声明的 `presets` 列表逐项取预设条目，不做运行时循环过滤；未注册的数据类型抛 `Error: 未注册的数据类型：<id>`；类型声明了未注册的预设抛 `Error: 数据类型「<dataType>」声明了未注册的预设：<presetId>` |
| `format(presetId, value, config?)` | `string \| Record<string, unknown>` | 委托预设条目的 `transform`：纯文本预设返回 `string`，`image` / `link` 返回结构化对象；未注册的预设抛 `Error: 未注册的预设：<id>`                                                                                            |
| `extend(options)`                  | `Formatter`                         | 合并 `options` 与当前字典生成新的不可变字典并返回新实例；不修改本实例字典，扩展前后两个实例互不影响；label 覆盖逐层累积，后覆盖先                                                                                           |

`dataTypes` / `presets` 是实例上已冻结的字典属性，直接读取条目（如 `formatter.dataTypes.boolean.defaultTransform(true)`）不抛错；修改会静默失败（非严格模式）或抛 `TypeError`（严格模式），禁止依赖此行为。

## 典型示例

### 注入 reviewStatus 业务预设

注入新预设后，必须把它加进目标数据类型条目的 `presets` 列表（覆盖内置类型时完整重写该列表），`getPresetOptions` 才会返回它：

```ts
import { createFormatter } from '@cat-kit/formatter'

const REVIEW_STATUS: Record<number, string> = { 0: '待审核', 1: '已通过', 2: '已驳回' }

const fmt = createFormatter().extend({
  presets: {
    reviewStatus: {
      label: '审核状态',
      config: {},
      transform: (value) => (value == null ? '' : (REVIEW_STATUS[Number(value)] ?? ''))
    }
  },
  dataTypes: {
    number: {
      label: '数字',
      presets: ['number', 'currency', 'percent', 'reviewStatus'],
      defaultTransform: (value) => (value == null ? '' : String(value))
    }
  }
})

console.log(fmt.getPresetOptions('number').map((option) => option.value))
// => ['number', 'currency', 'percent', 'reviewStatus']
console.log(fmt.format('reviewStatus', 1)) // => '已通过'
console.log(fmt.format('reviewStatus', null)) // => ''
```

### 自定义数据类型

```ts
import { createFormatter } from '@cat-kit/formatter'

const STATUS: Record<string, string> = { active: '启用', disabled: '停用' }

const fmt = createFormatter({
  dataTypes: {
    status: {
      label: '状态',
      presets: ['text'], // 复用内置 text 预设
      defaultTransform: (value) => STATUS[String(value)] ?? ''
    }
  }
})

console.log(fmt.getPresetOptions('status')) // => [{ value: 'text', label: '文本', config: {} }]
console.log(fmt.dataTypes.status?.defaultTransform('active')) // => '启用'
```

### label 覆盖做国际化

默认 label 为中文，`labels` 按 id 覆盖为任意语言；覆盖只影响新实例：

```ts
import { formatter } from '@cat-kit/formatter'

const enUS = formatter.extend({
  labels: {
    dataTypes: { string: 'Text', number: 'Number', date: 'Date', boolean: 'Boolean' },
    presets: {
      text: 'Text',
      number: 'Number',
      currency: 'Currency',
      percent: 'Percent',
      date: 'Date',
      datetime: 'Datetime',
      image: 'Image',
      link: 'Link',
      tags: 'Tags'
    }
  }
})

console.log(enUS.getPresetOptions('number').map((option) => option.label))
// => ['Number', 'Currency', 'Percent']
console.log(formatter.getPresetOptions('number').map((option) => option.label))
// => ['数字', '货币', '百分比']（原实例不受影响）
```

## 注意事项

> [!WARNING]
>
> - 本库是无头格式化库，不是 UI 组件库：`format` 只返回 `string` 或结构化对象（`image` 为 `{ src, size }`、`link` 为 `{ href, text }`），不产出 VNode / DOM / 任何框架渲染产物。
> - 只从包根导入：`import { createFormatter } from '@cat-kit/formatter'`；包没有子路径导出，也没有 CommonJS 入口。
> - `extend` 不可变：返回新实例，原实例字典不变；禁止依赖对 `formatter.dataTypes` / `formatter.presets` 的原地修改（字典已冻结）。
> - 覆盖内置数据类型条目时，`presets` 列表是静态声明的完整序列：只写新增预设会丢掉原有预设。
> - 只注入 `presets` 不改类型条目的 `presets` 列表时，新预设可经 `format` 直接调用，但不会出现在任何类型的 `getPresetOptions` 结果里。
> - label 覆盖可先声明、后注入条目：`extend({ labels: { presets: { reviewStatus: 'Review Status' } } })` 之后再注入 `reviewStatus` 预设，覆盖生效。

## 常见问题

### 报错 `Error: 未注册的预设：reviewStatus`

原因：调用的实例字典里没有该预设——预设注入到了另一个 `extend` 返回的实例上，或忘记注入。修复：在同一个实例链上注入：

```ts
import { createFormatter } from '@cat-kit/formatter'

const REVIEW_STATUS: Record<number, string> = { 0: '待审核', 1: '已通过', 2: '已驳回' }

const fmt = createFormatter().extend({
  presets: {
    reviewStatus: {
      label: '审核状态',
      config: {},
      transform: (value) => (value == null ? '' : (REVIEW_STATUS[Number(value)] ?? ''))
    }
  }
})

console.log(fmt.format('reviewStatus', 2)) // => '已驳回'
```

### 报错 `Error: 未注册的数据类型：status`

原因：`getPresetOptions` 的入参 id 不在实例的数据类型字典中。修复：注入对应类型条目后再查询：

```ts
import { createFormatter } from '@cat-kit/formatter'

const fmt = createFormatter({
  dataTypes: {
    status: { label: '状态', presets: ['text'], defaultTransform: (value) => String(value ?? '') }
  }
})

console.log(fmt.getPresetOptions('status')) // => [{ value: 'text', label: '文本', config: {} }]
```

### 注入预设后 `getPresetOptions` 看不到它

原因：类型条目的 `presets` 列表静态声明该类型可用的预设，只注入 `presets` 字典不会改类型条目。修复：把新预设 id 加进目标类型条目的 `presets` 列表（覆盖内置类型时完整重写），示例见本文 `## 典型示例` 的「注入 reviewStatus 业务预设」。
