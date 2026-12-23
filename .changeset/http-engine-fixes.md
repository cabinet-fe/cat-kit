---
"@cat-kit/http": patch
---

修复传输引擎与响应解析：`FetchEngine` 与 `XHREngine` 将 JSON 解析失败统一为 `HTTPError({ code: 'PARSE' })` 并携带 `url`、`config` 与原始响应（多值 `set-cookie` 合并）；`Content-Type` 推断支持 `+json` 后缀并按 MIME 类型精确匹配，`blob` 响应保留 `Content-Type`；`FetchEngine` 中止判定覆盖自定义 `reason` 与 `AbortSignal.timeout()` 并归类为 `ABORTED`，非空流的下载进度在 100% 只回调一次；`XHREngine` 修复超时与凭证配置可能不生效、非法 JSON 响应挂起的问题；拒绝纯空白的插件 `name`；移除从未抛出的预留错误码 `RETRY_LIMIT_EXCEEDED`。
