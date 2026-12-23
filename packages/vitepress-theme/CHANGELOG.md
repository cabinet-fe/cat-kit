# @cat-kit/vitepress-theme

## 1.0.3

### Patch Changes

- 2b3d9e7: 适配 TypeScript 7.1：

  - `@cat-kit/tsconfig`：移除 TypeScript 7 已弃用或与默认值重复的配置项（`esModuleInterop`、`allowSyntheticDefaultImports`、`allowJs`、`forceConsistentCasingInFileNames`、`isolatedModules`、`types: []` 等），`noImplicitAny` 保持 `false`；放宽可选 peer 依赖 `@types/bun` 至 `>=1.4.0`、`@types/node` 至 `>=24.0.0`；`tsconfig.vue.json` 接入 `@vue/content-mapper`（可选 peer `>=4.0.0-alpha.17`），Vue 项目需安装该包并使用 `tsc --runExternalCode -p tsconfig.json` 做类型检查与声明生成。
  - `@cat-kit/vitepress-theme`：类型检查与 `.d.vue.ts` 声明生成改用 `@vue/content-mapper`，移除 `vue-tsc` 依赖。

- Updated dependencies [44b066f]
- Updated dependencies [44b066f]
- Updated dependencies [44b066f]
- Updated dependencies [44b066f]
- Updated dependencies [6675dba]
  - @cat-kit/core@1.3.0
  - @cat-kit/fe@1.3.0
