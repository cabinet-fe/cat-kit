---
title: Formatter 数据格式化包
description: '@cat-kit/formatter 无头、零 UI、跨框架的数据格式化库'
outline: deep
sidebarOrder: 1
---

# Formatter 数据格式化包

`@cat-kit/formatter` 是一个无头（headless）、零 UI、跨框架的数据格式化库：以「数据类型 / 格式化预设」静态字典为骨架，`createFormatter` 工厂生成预设选项查询与转换入口，并导出开箱即用的默认实例。转换结果只有 `string` 或结构化对象（如 `{ src, size }`），不产出 VNode / DOM，表格、列表、选择器等任何渲染方自行决定展示方式，不绑定任何 UI 框架。

## 安装

```bash
# npm
npm install @cat-kit/formatter
# pnpm
pnpm add @cat-kit/formatter
# bun
bun add @cat-kit/formatter
```

只能从包根导入（`import { formatter } from '@cat-kit/formatter'`），包不提供子路径导出。数字与日期格式化复用 `@cat-kit/core` 的 `n` / `date` 原语，安装 `@cat-kit/formatter` 会自动带上该依赖。

## 内置类型与预设速查

内置 4 个数据类型。类型条目静态声明预设列表，按类型查询预设是字典直查：

| 数据类型  | label  | 默认转换                                          | 可用预设                        |
| --------- | ------ | ------------------------------------------------- | ------------------------------- |
| `string`  | 文本   | 原样输出（`null` / `undefined` 输出空串）         | `text`、`image`、`link`、`tags` |
| `number`  | 数字   | 数字格式（两位小数、千分位）                      | `number`、`currency`、`percent` |
| `date`    | 日期   | 日期格式 `yyyy-MM-dd`                             | `date`、`datetime`              |
| `boolean` | 布尔值 | `true` → 「是」，`false` → 「否」（空值输出空串） | 无                              |

内置 9 个格式化预设。纯文本预设转换返回 `string`，`image` / `link` 返回结构化对象：

| 预设       | label    | 默认配置                                                    | 转换示例                                                                                   |
| ---------- | -------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `text`     | 文本     | `{}`（不截断）                                              | `'一段很长的文本'` + `maxLength: 4` → `'一段很长'`                                         |
| `number`   | 数字     | `{ precision: 2, separator: ',', prefix: '', suffix: '' }`  | `1234.5` → `'1,234.50'`                                                                    |
| `currency` | 货币     | `{ precision: 2, separator: ',', prefix: '¥', suffix: '' }` | `1234.5` → `'¥1,234.50'`                                                                   |
| `percent`  | 百分比   | `{ precision: 2, prefix: '', suffix: '%' }`                 | `0.12` → `'12.00%'`                                                                        |
| `date`     | 日期     | `{ pattern: 'yyyy-MM-dd' }`                                 | `new Date(2026, 9, 31)` → `'2026-10-31'`                                                   |
| `datetime` | 日期时间 | `{ pattern: 'yyyy-MM-dd HH:mm:ss' }`                        | `new Date(2026, 9, 31, 8, 30, 5)` → `'2026-10-31 08:30:05'`                                |
| `image`    | 图片     | `{ size: 40 }`                                              | `'/avatar.png'` + `size: 64` → `{ src: '/avatar.png', size: 64 }`                          |
| `link`     | 链接     | `{}`（显示地址本身）                                        | `'https://example.com'` + `text: '文档'` → `{ href: 'https://example.com', text: '文档' }` |
| `tags`     | 标签     | `{ separator: '、' }`                                       | `['前端', '工具库']` → `'前端、工具库'`                                                    |

配置参数说明：

- `precision`：小数位数，`number` / `currency` / `percent` 使用
- `pattern`：日期格式模式（占位符与 `@cat-kit/core` 的 `Dater.format` 一致：`yyyy` / `MM` / `dd` / `HH` / `mm` / `ss`），`date` / `datetime` 使用
- `prefix` / `suffix`：结果前缀与后缀，`number` / `currency` / `percent` 使用
- `maxLength`：最大展示长度，超出截断，`text` 使用
- `separator`：千分位分隔符（传空字符串表示不分隔）或标签拼接分隔符，`number` / `currency` / `tags` 使用
- `size`：图片渲染尺寸（像素），`image` 使用
- `text`：链接显示文本，`link` 使用

## 默认实例

默认实例 `formatter` 与无参 `createFormatter()` 行为一致，直接使用即可：

```typescript
import { formatter } from '@cat-kit/formatter'

// 按数据类型拿预设选项列表（含 label 与默认配置），选择器组件可直接消费
formatter.getPresetOptions('number')
// [
//   { value: 'number', label: '数字', config: { precision: 2, separator: ',', prefix: '', suffix: '' } },
//   { value: 'currency', label: '货币', config: { precision: 2, separator: ',', prefix: '¥', suffix: '' } },
//   { value: 'percent', label: '百分比', config: { precision: 2, prefix: '', suffix: '%' } }
// ]

// 按预设 + 配置转换值；第三个参数覆盖默认配置的部分字段
formatter.format('currency', 1234.5) // '¥1,234.50'
formatter.format('number', 1234.5, { precision: 1, separator: '' }) // '1234.5'
formatter.format('date', '2026-10-31 08:30:05', { pattern: 'MM/dd' }) // '10/31'

// 未选预设时的类型默认转换（空值输出空串）
formatter.dataTypes.boolean.defaultTransform(true) // '是'
```

空值与非法输入的行为：

- `null` / `undefined`：全部预设输出空串（`image` 输出 `{ src: '', size }`）
- 非有限数字（`NaN` / `Infinity` / 不可解析字符串 / 空白字符串）：`number` / `currency` / `percent` 输出空串
- 非法日期（如 `'not-a-date'`）：`date` / `datetime` 输出空串
- `tags` 入值为数组时逐项转文本并过滤空项，非数组值视为单个标签

## createFormatter

`createFormatter` 基于内置字典生成实例，可在创建时注入与 `extend` 相同的三类扩展：

```typescript
import { createFormatter } from '@cat-kit/formatter'

const fmt = createFormatter()
// 与默认实例行为一致
fmt.format('percent', 0.12) // '12.00%'
```

`Formatter` 实例的完整接口：

```typescript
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
  /** 合并字典生成新实例，不修改本实例 */
  extend(options: FormatterOptions): Formatter
}
```

查询或转换未注册的 id 抛错：`getPresetOptions` 抛 `未注册的数据类型：<id>`，`format` 抛 `未注册的预设：<id>`。

## 扩展

三类扩展（自定义预设、自定义数据类型、label 覆盖）在 `createFormatter(options)` 与 `extend(options)` 中使用同一份 `FormatterOptions`：`presets` 注入自定义预设（同 id 覆盖内置条目）、`dataTypes` 注入自定义数据类型、`labels` 按 id 覆盖 label。扩展合并字典生成新的不可变字典并返回新实例，原实例不受影响。

### 自定义预设：注入 reviewStatus 业务预设

预设条目含 `label`、默认 `config` 与 `transform` 三部分。要让新预设出现在某数据类型的选项列表里，需同时覆盖该类型条目的 `presets` 列表（覆盖时完整重写该列表）：

```typescript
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
    // 覆盖 number 类型条目：presets 列表静态声明，需包含原有预设
    number: {
      label: '数字',
      presets: ['number', 'currency', 'percent', 'reviewStatus'],
      defaultTransform: (value) => (value == null ? '' : String(value))
    }
  }
})

fmt.getPresetOptions('number') // [..., { value: 'reviewStatus', label: '审核状态', config: {} }]
fmt.format('reviewStatus', 1) // '已通过'
```

### 自定义数据类型

```typescript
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

fmt.getPresetOptions('status') // [{ value: 'text', label: '文本', config: {} }]
fmt.dataTypes.status?.defaultTransform('active') // '启用'
```

### label 覆盖：国际化

默认 label 为中文，`labels` 按 id 覆盖为任意语言：

```typescript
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

enUS.getPresetOptions('number')
// [{ value: 'number', label: 'Number', ... }, { value: 'currency', label: 'Currency', ... }, ...]

formatter.getPresetOptions('number') // 原实例仍输出中文 label
```

label 覆盖可先声明、后扩展对应条目：`extend({ labels: { presets: { reviewStatus: 'Review Status' } } })` 之后再注入 `reviewStatus` 预设，覆盖同样生效。

## 注意事项

- `image` / `link` 是渲染型预设，返回结构化对象（`image` 为 `{ src, size }`，`link` 为 `{ href, text }`），由下游自行渲染；本包全程不产出 VNode / DOM。
- `percent` 的入值是比例（`0.12` 表示 12%），不是百分数。
- `format` 的 `config` 参数只覆盖传入的字段，显式传 `undefined` 的字段不覆盖默认值；预设未声明的字段被忽略。
- 扩展不可变：`extend` 返回新实例，扩展前后两个实例互不影响；同 id 注入直接覆盖内置条目，原实例的内置条目保持不变。
