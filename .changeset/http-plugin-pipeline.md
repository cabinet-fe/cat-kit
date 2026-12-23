---
"@cat-kit/http": patch
---

修复插件管道在重试场景重复执行：`afterRespond` 通过 `client.request()` 重试得到的已完成响应会直接返回，下游 `afterRespond` 不再重复执行；嵌套重试失败时 `onError` 只触发一次；`beforeRequest` 或成功路径 `afterRespond` 抛错时不再重入错误路径的 `afterRespond`。
