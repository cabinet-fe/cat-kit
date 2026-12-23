---
title: "@cat-kit/tsconfig TypeScript 配置预设"
description: 按 Node.js、Bun、浏览器、Vue 3 四种运行环境划分的 TypeScript 共享配置预设，项目 tsconfig 一行 extends 接入，统一 ESNext 目标、bundler 模块解析、strict 默认值与额外代码质量检查，兼容 TypeScript 6.0 与 7.x。
aliases: [tsconfig preset, TypeScript 配置, 共享 tsconfig, ts 配置继承, typescript-config]
keywords: [tsconfig.json, tsconfig.node.json, tsconfig.bun.json, tsconfig.web.json, tsconfig.vue.json, extends, moduleResolution, bundler 解析, verbatimModuleSyntax, noUncheckedIndexedAccess, noImplicitAny, strict, esModuleInterop, TS5108, TypeScript 7, contentMappers, "@vue/content-mapper", runExternalCode, types, DOM, JSX, TS2688, Cannot find type definition file, 配置继承]
---

# @cat-kit/tsconfig TypeScript 配置预设

`@cat-kit/tsconfig` 是 JSON 配置预设包，不是编程 API：发布 1 份基础配置（`tsconfig.json`）加 4 份运行环境预设（`tsconfig.node.json`、`tsconfig.bun.json`、`tsconfig.web.json`、`tsconfig.vue.json`），项目在自己的 `tsconfig.json` 中用 `extends` 继承其中一份，只补 `include`、`outDir`、`rootDir` 等项目私有选项。当前版本 2.0.1；peer 依赖 `typescript >= 6.0.0`（兼容 7.x，`tsconfig.vue.json` 的 `contentMappers` 需 `>= 7.1`）、`@types/node >= 24.0.0`、`@types/bun >= 1.4.0`、`@vue/content-mapper >= 4.0.0-alpha.17`，四者均声明为可选（`peerDependenciesMeta.optional`）。

## 安装

```bash
bun add -d @cat-kit/tsconfig typescript
```

按运行环境补装类型包或扩展：Node.js 项目装 `@types/node`（>= 24），Bun 项目装 `@types/bun`（>= 1.4），Vue 项目装 `@vue/content-mapper`（>= 4.0.0-alpha.17），浏览器项目无需额外包。`types` 编译选项指向未安装的类型包时，`tsc` 报 `error TS2688: Cannot find type definition file for '<包名>'.`。

新建项目 `tsconfig.json`，继承基础预设并补项目私有选项（完整文件，直接可用）：

```json
{
  "extends": "@cat-kit/tsconfig/tsconfig.json",
  "compilerOptions": { "outDir": "./dist", "rootDir": "./src" },
  "include": ["src/**/*"]
}
```

- `extends` 值写包名路径（`@cat-kit/tsconfig/tsconfig.node.json` 形式），包管理器会解析到 `node_modules/@cat-kit/tsconfig/` 下的 JSON 文件；本仓库各子包即采用此写法
- 预设内部的 `"extends": "./tsconfig.json"` 相对预设文件自身解析，环境预设自动带上基础配置，消费者只 extends 环境预设一份即可
- 预设 JSON 内含注释（JSONC），TypeScript 原生支持；编辑器中把预设文件识别为 JSON with Comments 可获得 schema 提示

## 模块速查

| 预设 | 适用环境 | 一句话说明 |
| --- | --- | --- |
| `tsconfig.json` | 所有 TypeScript 项目 | 基础配置：ESNext 目标、bundler 解析、strict（但关闭 `noImplicitAny`）加额外代码质量检查 |
| `tsconfig.node.json` | Node.js 项目 | 基础配置 + `lib: ["ESNext"]`、`types: ["node"]` |
| `tsconfig.bun.json` | Bun 项目 | 基础配置 + `lib: ["ESNext"]`、`types: ["bun"]` |
| `tsconfig.web.json` | 浏览器 / 打包前端项目 | 基础配置 + DOM lib（`ESNext`、`DOM`、`DOM.Iterable`） |
| `tsconfig.vue.json` | Vue 3 + Vite 项目 | 基础配置 + `jsx: "preserve"`、`jsxImportSource: "vue"`、`contentMappers`（`@vue/content-mapper`） |

### tsconfig.json（基础配置）

完整文件内容：

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "noImplicitAny": false,
    "verbatimModuleSyntax": true,
    "noImplicitOverride": true,
    "noUncheckedIndexedAccess": true,
    "moduleDetection": "force",
    "noUnusedLocals": true,
    "noUnusedParameters": false,
    "allowUnreachableCode": false,
    "moduleResolution": "bundler",
    "skipLibCheck": true
  }
}
```

- 文件不写 `strict`，沿用 TypeScript 6.0 起的默认值 `strict: true`；唯一例外是显式 `"noImplicitAny": false`（隐式 `any` 不报错）。`"noUnusedParameters": false` 使未使用的函数参数不报错
- `allowJs`（默认 `false`）、`forceConsistentCasingInFileNames`（默认 `true`）、`types`（默认 `[]`，不自动注入 `@types/*`）均沿用 TypeScript 默认值，预设不写
- `esModuleInterop` 与 `allowSyntheticDefaultImports` 在 TypeScript 7 中已弃用且恒为 `true`，预设不写；项目自己把它们设为 `false` 时，TypeScript 7 报 `error TS5108: Option 'esModuleInterop=false' has been removed. Please remove it from your configuration.`，删除该项即可
- `moduleResolution: "bundler"` 面向 Vite、Rspack 等打包器，未启用 NodeNext
- `verbatimModuleSyntax: true` 要求类型导入写 `import type`，import / export 按原样输出，并隐含 `isolatedModules`

### tsconfig.node.json（Node.js）

完整文件内容：

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "lib": ["ESNext"],
    "types": ["node"]
  }
}
```

`types: ["node"]` 要求项目已安装 `@types/node`（可选 peer，`>= 24.0.0`），否则报 `TS2688`。lib 不含 DOM，Node 侧脚本无需浏览器声明。

### tsconfig.bun.json（Bun）

完整文件内容：

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "lib": ["ESNext"],
    "types": ["bun"]
  }
}
```

`types: ["bun"]` 要求项目已安装 `@types/bun`（可选 peer，`>= 1.4.0`），否则报 `TS2688`。lib 不含 DOM。

### tsconfig.web.json（浏览器）

完整文件内容：

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "lib": ["ESNext", "DOM", "DOM.Iterable"]
  }
}
```

预设不写 `types`，沿用 TypeScript 默认值 `[]`，不自动注入任何 `@types/*` 全局类型；需要时在项目自己的 tsconfig 里设置 `types` 字段。

### tsconfig.vue.json（Vue 3）

完整文件内容：

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "vue"
  },
  "contentMappers": [{ "package": "@vue/content-mapper" }]
}
```

- `jsx: "preserve"` 保留 JSX / TSX 原样输出，转换交给 Vite 的 Vue 插件；`jsxImportSource: "vue"` 使自动注入的 JSX 工厂来自 Vue 3
- `contentMappers` 启用 TypeScript 7.1 Content Mapper，由 `@vue/content-mapper` 将 `.vue` 单文件组件映射为 TS 供 `tsc` 检查与生成 `.d.vue.ts`；CLI 执行必须加 `--runExternalCode`（如 `tsc --runExternalCode -p tsconfig.json --noEmit`）
- 项目在自己的 `tsconfig.json` 中声明 `contentMappers` 时，会整体替换预设里的 `contentMappers` 数组
- 本预设不继承 `tsconfig.web.json`，lib 不含 DOM；代码里用到 `window`、`document` 时在项目自己的 tsconfig 补 `"lib": ["ESNext", "DOM", "DOM.Iterable"]`
