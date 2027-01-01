# @cat-kit/http

## 1.3.1

### Patch Changes

- Updated dependencies [ca9dfa1]
  - @cat-kit/core@1.3.1

## 1.3.0

### Minor Changes

- 036294e: 新增导出 `BeforeRequestContext` 与 `AfterRespondContext` 类型；`get<T = any>` 的默认泛型放宽为 `any`。

### Patch Changes

- 036294e: 修复传输引擎与响应解析：`FetchEngine` 与 `XHREngine` 将 JSON 解析失败统一为 `HTTPError({ code: 'PARSE' })` 并携带 `url`、`config` 与原始响应（多值 `set-cookie` 合并）；`Content-Type` 推断支持 `+json` 后缀并按 MIME 类型精确匹配，`blob` 响应保留 `Content-Type`；`FetchEngine` 中止判定覆盖自定义 `reason` 与 `AbortSignal.timeout()` 并归类为 `ABORTED`，非空流的下载进度在 100% 只回调一次；`XHREngine` 修复超时与凭证配置可能不生效、非法 JSON 响应挂起的问题；拒绝纯空白的插件 `name`；移除从未抛出的预留错误码 `RETRY_LIMIT_EXCEEDED`。
- 036294e: 修复插件管道在重试场景重复执行：`afterRespond` 通过 `client.request()` 重试得到的已完成响应会直接返回，下游 `afterRespond` 不再重复执行；嵌套重试失败时 `onError` 只触发一次；`beforeRequest` 或成功路径 `afterRespond` 抛错时不再重入错误路径的 `afterRespond`。
- 036294e: 修复 `TokenPlugin` 刷新流程：并发 401 共享同一个刷新任务，错峰到达的 401 在令牌已更新时跳过 `onRefresh` 直接重试；`afterRespond` 刷新前检查 `isRefreshExpired`，已过期时调用 `onRefreshExpired` 并抛出 `HTTPError({ code: 'AUTH' })`。
- 036294e: 修复请求 URL 与配置合并：相对 URL 拼接只作用于路径部分，query 中的 `https://` 不再被破坏；`config.query` 在 `beforeRequest` 插件链结束后统一拼入 URL（`beforeRequest` 的 `context.url` 不再包含 query，插件修改的 `config.query` 会生效），URL 含 `#hash` 时 query 插在 `#` 之前；`origin` 与无前导斜杠的 `prefix` 拼接时自动补齐 `/`；单次请求显式传入的 `undefined` 不再覆盖客户端默认配置；请求头已显式设置同名 XSRF 头（大小写不敏感）时不再注入 Cookie 值，Cookie 值编码非法时回退原始值。
- Updated dependencies [44b066f]
- Updated dependencies [44b066f]
- Updated dependencies [44b066f]
- Updated dependencies [44b066f]
- Updated dependencies [6675dba]
  - @cat-kit/core@1.3.0

## 1.2.2

### Patch Changes

- Updated dependencies [68baad1]
  - @cat-kit/core@1.2.2

## 1.2.1

### Patch Changes

- Updated dependencies [52e4851]
  - @cat-kit/core@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies [9b81c02]
  - @cat-kit/core@1.2.0

## 1.1.8

### Patch Changes

- 71a780e: fix(http): FetchEngine 在缺少 Headers.getSetCookie 的环境兼容读取 set-cookie
  - @cat-kit/core@1.1.8

## 1.1.7

### Patch Changes

- b621023: refactor(http): 插件 hook 改为对象上下文；移除 HTTPRetryPlugin，Token 内置 maxRetries；导出 IHTTPClient 与 getEngine()
  - @cat-kit/core@1.1.7

## 1.1.6

### Patch Changes

- **@cat-kit/http**（破坏性重命名，按 patch 发布）：`HTTPResponse.data` 重命名为 `body`，调用方需将访问 `data` 的代码改为 `body`。

  **@cat-kit/core**：`$str.joinUrlPath` 过滤空路径段，修复 base URL 为空字符串时产生多余 `/` 的问题。

- Updated dependencies
  - @cat-kit/core@1.1.6

## 1.1.5

### Patch Changes

- Updated dependencies [7a04cb8]
  - @cat-kit/core@1.1.5

## 1.1.4

### Patch Changes

- Updated dependencies [6f26bd7]
  - @cat-kit/core@1.1.4

## 1.1.3

### Patch Changes

- a54474e: http 包源码同时发布
  - @cat-kit/core@1.1.3

## 1.1.2

### Patch Changes

- 5a18a14: http 工具增强
- Updated dependencies [5a18a14]
  - @cat-kit/core@1.1.2

## 1.1.1

### Patch Changes

- @cat-kit/core@1.1.1

## 1.1.0

### Patch Changes

- @cat-kit/core@1.1.0

## 1.0.7

### Patch Changes

- @cat-kit/core@1.0.7

## 1.0.6

### Patch Changes

- @cat-kit/core@1.0.6

## 1.0.5

### Patch Changes

- 407e248: 更新包构建
- Updated dependencies [407e248]
  - @cat-kit/core@1.0.5

## 1.0.4

### Patch Changes

- Updated dependencies [2ad5b2e]
  - @cat-kit/core@1.0.4

## 1.0.3

### Patch Changes

- 455541f: 新增虚拟化 API 和 Tween API
  - @cat-kit/core@1.0.3
