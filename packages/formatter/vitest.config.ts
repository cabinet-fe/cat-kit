import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    // 默认 node；需要 DOM 的测试文件在文件头加 // @vitest-environment happy-dom
    environment: 'node',
    // 编译缓存：模块编译结果落盘，跨测试运行复用
    experimental: { fsModuleCache: true },
    // 测试用例随后续版本补充，包内暂无测试文件时也通过，避免阻塞 turbo 全量 test
    passWithNoTests: true
  }
})
