---
"@cat-kit/http": patch
---

修复 `TokenPlugin` 刷新流程：并发 401 共享同一个刷新任务，错峰到达的 401 在令牌已更新时跳过 `onRefresh` 直接重试；`afterRespond` 刷新前检查 `isRefreshExpired`，已过期时调用 `onRefreshExpired` 并抛出 `HTTPError({ code: 'AUTH' })`。
