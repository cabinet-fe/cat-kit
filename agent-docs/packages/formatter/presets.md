---
title: formatter 内置预设与数据类型
description: '内置 4 个数据类型（string / number / date / boolean）与 9 个预设（text / number / currency / percent / date / datetime / image / link / tags）的字典条目、默认配置、输入输出与边界行为：纯文本预设返回 string，image / link 返回结构化对象，空值与非有限数字、非法日期输出空串。'
aliases: [builtinPresets, builtinDataTypes, 预设字典, 格式化预设, 数据类型字典]
keywords:
  [
    text,
    number,
    currency,
    percent,
    date,
    datetime,
    image,
    link,
    tags,
    precision,
    pattern,
    maxLength,
    separator,
    prefix,
    suffix,
    千分位,
    货币符号,
    百分比,
    标签拼接,
    boolean 转换
  ]
---

# formatter 内置预设与数据类型

`@cat-kit/formatter` 从包根导出内置字典 `builtinDataTypes`（4 个数据类型条目）与 `builtinPresets`（9 个预设条目），以及全部条目与配置的 TypeScript 类型。`createFormatter()` / 默认实例 `formatter` 的字典即由这两本字典构成；`format(presetId, value, config?)` 直接调用预设条目的 `transform`。数字与日期格式化复用 `@cat-kit/core` 的 `n` / `date` 原语。

## 快速上手

```ts
import { formatter } from '@cat-kit/formatter'

console.log(formatter.format('currency', 1234.5)) // => '¥1,234.50'
console.log(formatter.format('percent', 0.12)) // => '12.00%'
console.log(formatter.format('datetime', new Date(2026, 9, 31, 8, 30, 5))) // => '2026-10-31 08:30:05'
console.log(formatter.format('image', '/avatar.png', { size: 64 })) // => { src: '/avatar.png', size: 64 }
```

## API 签名

```ts
import type {
  DataTypeEntry,
  PresetEntry,
  PresetConfig,
  TextPresetConfig,
  TagsPresetConfig,
  NumberPresetConfig,
  PercentPresetConfig,
  DatePresetConfig,
  ImagePresetConfig,
  ImagePresetResult,
  LinkPresetConfig,
  LinkPresetResult
} from '@cat-kit/formatter'

/** 数据类型条目 */
interface DataTypeEntry {
  /** 类型 label（默认中文） */
  label: string
  /** 该类型可用的预设 id 列表，静态声明；按类型查预设为字典直查 */
  presets: readonly PresetId[]
  /** 默认转换：未选预设时把值转为展示文本，null / undefined 输出空串 */
  defaultTransform: (value: unknown) => string
}

/** 预设条目；C 为配置类型，R 为转换结果类型 */
interface PresetEntry<C extends PresetConfig = PresetConfig, R = string | Record<string, unknown>> {
  /** 预设 label（默认中文） */
  label: string
  /** 该预设的默认配置参数 */
  config: C
  /** 转换函数：config 为在默认配置之上的覆盖 */
  transform: (value: unknown, config?: C) => R
}

/** 内置数据类型字典：key 为 string / number / date / boolean */
declare const builtinDataTypes: Record<'string' | 'number' | 'date' | 'boolean', DataTypeEntry>

/** 内置预设字典：key 为 text / number / currency / percent / date / datetime / image / link / tags */
declare const builtinPresets: {
  text: PresetEntry<TextPresetConfig, string>
  number: PresetEntry<NumberPresetConfig, string>
  currency: PresetEntry<NumberPresetConfig, string>
  percent: PresetEntry<PercentPresetConfig, string>
  date: PresetEntry<DatePresetConfig, string>
  datetime: PresetEntry<DatePresetConfig, string>
  image: PresetEntry<ImagePresetConfig, ImagePresetResult>
  link: PresetEntry<LinkPresetConfig, LinkPresetResult>
  tags: PresetEntry<TagsPresetConfig, string>
}

/** 图片预设转换结果 */
type ImagePresetResult = { src: string; size: number }
/** 链接预设转换结果 */
type LinkPresetResult = { href: string; text: string }

/** 各预设配置类型见 ## 参数说明 的字段表；全部字段可选 */
```

数据类型条目的声明在 `packages/formatter/dist/dictionary/data-types.d.ts`，预设条目与配置类型在 `packages/formatter/dist/dictionary/presets/` 目录（`text.d.ts` / `number.d.ts` / `date.d.ts` / `render.d.ts`），条目基础类型在 `packages/formatter/dist/types.d.ts`。

## 参数说明

| 参数（所属预设）                                 | 类型     | 默认                                                            | 必填 | 约束                                                                                                                                                                                                                               |
| ------------------------------------------------ | -------- | --------------------------------------------------------------- | :--: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `maxLength`（`text`）                            | `number` | 无（不截断）                                                    |  否  | 大于 0 且文本超长时截断到该长度；`0` 与负数不截断                                                                                                                                                                                  |
| `precision`（`number` / `currency` / `percent`） | `number` | `2`                                                             |  否  | 小数位数；四舍五入                                                                                                                                                                                                                 |
| `separator`（`number` / `currency`）             | `string` | `','`                                                           |  否  | 千分位分隔符；传空字符串 `''` 表示不分隔                                                                                                                                                                                           |
| `prefix`（`number` / `currency` / `percent`）    | `string` | `number` 为 `''`、`currency` 为 `'¥'`、`percent` 为 `''`        |  否  | 拼在结果前，如货币符号                                                                                                                                                                                                             |
| `suffix`（`number` / `currency` / `percent`）    | `string` | `number` 为 `''`、`currency` 为 `''`、`percent` 为 `'%'`        |  否  | 拼在结果后，如单位                                                                                                                                                                                                                 |
| `pattern`（`date` / `datetime`）                 | `string` | `date` 为 `'yyyy-MM-dd'`、`datetime` 为 `'yyyy-MM-dd HH:mm:ss'` |  否  | 占位符与 `@cat-kit/core` 的 `Dater.format` 一致：`yyyy` / `MM` / `dd` / `HH` / `mm` / `ss`（双字母占位符补零，大小写变体 `DD` 与 `dd` 一样补零；不补零的只有单字母变体 `M` / `d` / `H` / `h` / `m` / `s` 与原样输出年份的 `YYYY`） |
| `size`（`image`）                                | `number` | `40`                                                            |  否  | 渲染尺寸（像素，正方形边长），原样进入结果对象                                                                                                                                                                                     |
| `text`（`link`）                                 | `string` | 无（显示地址本身）                                              |  否  | 覆盖链接的展示文案                                                                                                                                                                                                                 |
| `separator`（`tags`）                            | `string` | `'、'`                                                          |  否  | 标签拼接分隔符                                                                                                                                                                                                                     |

`format(presetId, value, config)` 的 `config` 只覆盖传入字段；显式传 `undefined` 的字段不覆盖默认值，预设未声明的字段被忽略。

## 方法与事件

预设条目的 `transform(value, config?)` 全部同步。按入值形态给出行为：

| 预设（label）          | 返回类型            | 行为                                                                                                                                   |
| ---------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `text`（文本）         | `string`            | 值转文本；配置 `maxLength > 0` 且超长时截断。`null` / `undefined` → `''`                                                               |
| `number`（数字）       | `string`            | 千分位分组 + 定精度 + 前后缀；分组复用 `@cat-kit/core` 的 CNY 货币格式化。空值、空白字符串、`NaN` / `Infinity` / 不可解析字符串 → `''` |
| `currency`（货币）     | `string`            | 同 `number`，默认 `prefix: '¥'`                                                                                                        |
| `percent`（百分比）    | `string`            | 入值为比例（`0.12` 表示 12%）：值 × 100 后定精度 + 前后缀，默认 `suffix: '%'`；不做千分位分组。非法入值 → `''`                         |
| `date`（日期）         | `string`            | 按 `pattern` 格式化，接受 `Date` / 时间戳 / 日期字符串。空值与非法日期（如 `'not-a-date'`）→ `''`                                      |
| `datetime`（日期时间） | `string`            | 同 `date`，默认 `pattern: 'yyyy-MM-dd HH:mm:ss'`                                                                                       |
| `image`（图片）        | `ImagePresetResult` | 返回 `{ src, size }`：`src` 为值转文本（空值 → `''`），`size` 为配置尺寸；空值也返回对象，不是 `''`                                    |
| `link`（链接）         | `LinkPresetResult`  | 返回 `{ href, text }`：`href` 为值转文本（空值 → `''`），`text` 未配置时等于 `href`                                                    |
| `tags`（标签）         | `string`            | 数组逐项转文本、过滤空项（`null` / `undefined` / `''`）后按 `separator` 拼接；非数组值视为单个标签                                     |

四个数据类型条目（`builtinDataTypes`）：

| 数据类型  | label  | `presets` 列表                     | `defaultTransform` 行为                                                                          |
| --------- | ------ | ---------------------------------- | ------------------------------------------------------------------------------------------------ |
| `string`  | 文本   | `text` / `image` / `link` / `tags` | 同 `text` 预设（原样输出，`null` / `undefined` → `''`）                                          |
| `number`  | 数字   | `number` / `currency` / `percent`  | 同 `number` 预设（两位小数、千分位）                                                             |
| `date`    | 日期   | `date` / `datetime`                | 同 `date` 预设（`yyyy-MM-dd`）                                                                   |
| `boolean` | 布尔值 | 空（该类型无预设）                 | `null` / `undefined` → `''`；其余按 truthy / falsy 判定：`true` → `'是'`，`false` / `0` → `'否'` |

## 典型示例

### 数字、货币与百分比

```ts
import { formatter } from '@cat-kit/formatter'

console.log(formatter.format('number', 1234.5)) // => '1,234.50'
console.log(formatter.format('number', 1234.5, { precision: 1, separator: '' })) // => '1234.5'
console.log(formatter.format('currency', 1234.5)) // => '¥1,234.50'
console.log(formatter.format('currency', 1234.5, { prefix: '$', suffix: ' USD' })) // => '$1,234.50 USD'
console.log(formatter.format('percent', 0.12)) // => '12.00%'
console.log(formatter.format('percent', 0.12, { precision: 0 })) // => '12%'
console.log(formatter.format('number', 'abc')) // => ''（不可解析 → 空串）
```

### 日期与日期时间

```ts
import { formatter } from '@cat-kit/formatter'

const at = new Date(2026, 9, 31, 8, 30, 5)
console.log(formatter.format('date', at)) // => '2026-10-31'
console.log(formatter.format('datetime', at)) // => '2026-10-31 08:30:05'
console.log(formatter.format('date', '2026-10-31 08:30:05', { pattern: 'MM/dd' })) // => '10/31'
console.log(formatter.format('date', 'not-a-date')) // => ''（非法日期 → 空串）
```

### 渲染型与文本型预设

```ts
import { formatter } from '@cat-kit/formatter'

// image / link 返回结构化对象，由下游自行渲染
console.log(formatter.format('image', '/avatar.png', { size: 64 })) // => { src: '/avatar.png', size: 64 }
console.log(formatter.format('image', null)) // => { src: '', size: 40 }
console.log(formatter.format('link', 'https://example.com', { text: '文档' }))
// => { href: 'https://example.com', text: '文档' }
console.log(formatter.format('link', 'https://example.com'))
// => { href: 'https://example.com', text: 'https://example.com' }

// text 截断与 tags 拼接
console.log(formatter.format('text', '一段很长的文本', { maxLength: 4 })) // => '一段很长'
console.log(formatter.format('tags', ['前端', '工具库'])) // => '前端、工具库'
console.log(formatter.format('tags', ['前端', '', null, '工具库'], { separator: '; ' })) // => '前端; 工具库'
console.log(formatter.format('tags', '单标签')) // => '单标签'（非数组视为单个标签）
```

## 注意事项

> [!WARNING]
>
> - `image` / `link` 是渲染型预设：返回结构化对象（`{ src, size }` / `{ href, text }`），不返回字符串；空值也返回对象（`src` / `href` 为 `''`）。
> - `percent` 的入值是比例（`0.12` 表示 12%），不是百分数（`12`）；传 `12` 会得到 `'1200.00%'`。
> - 数字类预设的空值边界：`null` / `undefined`、空白字符串、`NaN` / `Infinity` / 不可解析字符串全部输出 `''`，不输出 `'0.00'`。
> - 日期类预设的空值与非法日期输出 `''`；日期字符串的解析结果取决于运行时时区（无时区标记的 ISO 字符串按本地时区）。
> - `number` / `currency` 的千分位分组先得到 `,` 分组串，再把其中全部 `,` 替换为 `separator`：传 `''` 取消分隔；传 `', '` 会得到 `'1, 234.50'`（每个逗号后补空格），不是 `'1,234.50'`。
> - `boolean` 类型条目无预设：`getPresetOptions('boolean')` 返回空数组，`'是'` / `'否'` 经 `formatter.dataTypes.boolean.defaultTransform(value)` 获取。
