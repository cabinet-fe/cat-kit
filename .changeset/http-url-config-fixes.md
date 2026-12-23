---
"@cat-kit/http": patch
---

修复请求 URL 与配置合并：相对 URL 拼接只作用于路径部分，query 中的 `https://` 不再被破坏；`config.query` 在 `beforeRequest` 插件链结束后统一拼入 URL（`beforeRequest` 的 `context.url` 不再包含 query，插件修改的 `config.query` 会生效），URL 含 `#hash` 时 query 插在 `#` 之前；`origin` 与无前导斜杠的 `prefix` 拼接时自动补齐 `/`；单次请求显式传入的 `undefined` 不再覆盖客户端默认配置；请求头已显式设置同名 XSRF 头（大小写不敏感）时不再注入 Cookie 值，Cookie 值编码非法时回退原始值。
