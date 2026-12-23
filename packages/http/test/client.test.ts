import { HTTPClient, HTTPError, HttpEngine, TokenPlugin, mergeRequestConfig } from '@cat-kit/http'
import type { HTTPResponse, RequestConfig } from '@cat-kit/http'
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'

// Mock 全局 fetch
const mockFetch = vi.fn()

// Mock window 对象（模拟浏览器环境）
if (typeof window === 'undefined') {
  // @ts-ignore
  global.window = { fetch: mockFetch }
} else {
  window.fetch = mockFetch
}

global.fetch = mockFetch

describe('HTTPClient', () => {
  beforeEach(() => {
    mockFetch.mockClear()
    // 默认的成功响应
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers([['content-type', 'application/json']]),
      text: async () => '{"message": "success"}',
      blob: async () => new Blob(),
      arrayBuffer: async () => new ArrayBuffer(8)
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('构造函数', () => {
    it('应该能创建基本的客户端实例', () => {
      const client = new HTTPClient()
      expect(client).toBeInstanceOf(HTTPClient)
    })

    it('应该能创建带前缀的客户端实例', () => {
      const client = new HTTPClient('/api')
      expect(client).toBeInstanceOf(HTTPClient)
    })

    it('应该能创建带配置的客户端实例', () => {
      const client = new HTTPClient('/api', { timeout: 5000, headers: { 'X-Custom': 'value' } })
      expect(client).toBeInstanceOf(HTTPClient)
    })
  })

  describe('GET 请求', () => {
    it('应该能发送基本的 GET 请求', async () => {
      const client = new HTTPClient()
      await client.get('/users')

      expect(mockFetch).toHaveBeenCalledWith('/users', expect.objectContaining({ method: 'GET' }))
    })

    it('应该能处理查询参数', async () => {
      const client = new HTTPClient()
      await client.get('/users', { query: { name: 'test', age: 25 } })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('?name=test&age=25'),
        expect.any(Object)
      )
    })

    it('应该能合并 URL 中已有的查询参数', async () => {
      const client = new HTTPClient()
      await client.get('/users?id=1', { query: { name: 'test' } })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('?id=1&name=test'),
        expect.any(Object)
      )
    })

    it('应该能拼接前缀', async () => {
      const client = new HTTPClient('/api')
      await client.get('/users')

      expect(mockFetch).toHaveBeenCalledWith('/api/users', expect.any(Object))
    })

    it('应该能处理完整的 URL', async () => {
      const client = new HTTPClient('/api')
      await client.get('https://example.com/users')

      expect(mockFetch).toHaveBeenCalledWith('https://example.com/users', expect.any(Object))
    })
  })

  describe('POST 请求', () => {
    it('应该能发送基本的 POST 请求', async () => {
      const client = new HTTPClient()
      const data = { name: 'test', age: 25 }

      await client.post('/users', data)

      expect(mockFetch).toHaveBeenCalledWith(
        '/users',
        expect.objectContaining({ method: 'POST', body: JSON.stringify(data) })
      )
    })

    it('应该能发送 FormData', async () => {
      const client = new HTTPClient()
      const formData = new FormData()
      formData.append('name', 'test')

      await client.post('/upload', formData)

      expect(mockFetch).toHaveBeenCalledWith(
        '/upload',
        expect.objectContaining({ method: 'POST', body: formData })
      )
    })

    it('应该能发送 URLSearchParams 并自动设置 Content-Type', async () => {
      const client = new HTTPClient()
      const params = new URLSearchParams({ name: 'test', age: '25' })

      await client.post('/search', params)

      expect(mockFetch).toHaveBeenCalledWith(
        '/search',
        expect.objectContaining({
          method: 'POST',
          body: params,
          headers: expect.objectContaining({ 'Content-Type': 'application/x-www-form-urlencoded' })
        })
      )
    })

    it('FormData 不应自动设置 Content-Type', async () => {
      const client = new HTTPClient()
      const formData = new FormData()
      formData.append('file', 'test')

      await client.post('/upload', formData)

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit]
      const h = init.headers as Record<string, string>
      expect(h['Content-Type']).toBeUndefined()
    })

    it('应该能添加自定义头部', async () => {
      const client = new HTTPClient()
      await client.post('/users', { name: 'test' }, { headers: { 'X-Custom-Header': 'value' } })

      expect(mockFetch).toHaveBeenCalledWith(
        '/users',
        expect.objectContaining({
          headers: expect.objectContaining({ 'X-Custom-Header': 'value' })
        })
      )
    })
  })

  describe('PUT 请求', () => {
    it('应该能发送 PUT 请求', async () => {
      const client = new HTTPClient()
      const data = { name: 'updated' }

      await client.put('/users/1', data)

      expect(mockFetch).toHaveBeenCalledWith(
        '/users/1',
        expect.objectContaining({ method: 'PUT', body: JSON.stringify(data) })
      )
    })
  })

  describe('DELETE 请求', () => {
    it('应该能发送 DELETE 请求', async () => {
      const client = new HTTPClient()
      await client.delete('/users/1')

      expect(mockFetch).toHaveBeenCalledWith(
        '/users/1',
        expect.objectContaining({ method: 'DELETE' })
      )
    })
  })

  describe('PATCH 请求', () => {
    it('应该能发送 PATCH 请求', async () => {
      const client = new HTTPClient()
      const data = { age: 26 }

      await client.patch('/users/1', data)

      expect(mockFetch).toHaveBeenCalledWith(
        '/users/1',
        expect.objectContaining({ method: 'PATCH', body: JSON.stringify(data) })
      )
    })
  })

  describe('HEAD 请求', () => {
    it('应该能发送 HEAD 请求', async () => {
      const client = new HTTPClient()
      await client.head('/users')

      expect(mockFetch).toHaveBeenCalledWith('/users', expect.objectContaining({ method: 'HEAD' }))
    })
  })

  describe('OPTIONS 请求', () => {
    it('应该能发送 OPTIONS 请求', async () => {
      const client = new HTTPClient()
      await client.options('/users')

      expect(mockFetch).toHaveBeenCalledWith(
        '/users',
        expect.objectContaining({ method: 'OPTIONS' })
      )
    })
  })

  describe('请求分组', () => {
    it('应该能创建请求分组', () => {
      const client = new HTTPClient('/api')
      const userGroup = client.group('/users')

      expect(userGroup).toBeInstanceOf(HTTPClient)
    })

    it('分组请求应该拼接正确的路径', async () => {
      const client = new HTTPClient('/api')
      const userGroup = client.group('/users')

      await userGroup.get('/profile')

      expect(mockFetch).toHaveBeenCalledWith('/api/users/profile', expect.any(Object))
    })
  })

  describe('请求配置合并', () => {
    it('应该能合并全局头部和请求头部', async () => {
      const client = new HTTPClient('/api', {
        headers: { 'X-Global': 'global-value', 'X-Override': 'global' }
      })

      await client.get('/users', { headers: { 'X-Custom': 'custom-value', 'X-Override': 'local' } })

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/users',
        expect.objectContaining({
          headers: expect.objectContaining({
            'X-Global': 'global-value',
            'X-Custom': 'custom-value',
            'X-Override': 'local' // 应该被请求头覆盖
          })
        })
      )
    })

    it('不应该将客户端插件配置透传给 fetch', async () => {
      const client = new HTTPClient('/api', {
        plugins: [
          {
            name: 'noop',
            beforeRequest() {
              return
            }
          }
        ],
        timeout: 3000
      })

      await client.get('/users')

      const [, requestInit] = mockFetch.mock.calls[0] as [string, RequestInit]

      expect((requestInit as any).plugins).toBeUndefined()
      expect((requestInit as any).origin).toBeUndefined()
      expect(requestInit.signal).toBeDefined()
    })
  })

  describe('响应处理', () => {
    it('应该能正确解析 JSON 响应', async () => {
      const client = new HTTPClient()
      const response = await client.get('/users')

      expect(response.body).toEqual({ message: 'success' })
      expect(response.code).toBe(200)
    })

    it('应该能处理不同的响应类型', async () => {
      const client = new HTTPClient()

      // 测试 text 类型
      const textResponse = await client.get('/data', { responseType: 'text' })
      expect(textResponse.body).toBeDefined()
    })

    it('未设置 responseType 时根据 Content-Type 自动推断为 text', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers([['content-type', 'text/plain']]),
        text: async () => 'hello world',
        blob: async () => new Blob(),
        arrayBuffer: async () => new ArrayBuffer(8)
      })

      const client = new HTTPClient()
      const response = await client.get('/text')

      expect(response.body).toBe('hello world')
    })

    it('未设置 responseType 时根据 Content-Type 自动推断为 blob', async () => {
      const blobData = new Blob(['image'])
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers([['content-type', 'image/png']]),
        text: async () => 'invalid',
        blob: async () => blobData,
        arrayBuffer: async () => new ArrayBuffer(8)
      })

      const client = new HTTPClient()
      const response = await client.get('/image')

      expect(response.body).toBeInstanceOf(Blob)
    })

    it('应该保留原始响应对象', async () => {
      const client = new HTTPClient()
      const response = await client.get('/users')

      expect(response.raw).toBeDefined()
    })

    it('空响应体在 json 模式下应返回 null', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204,
        headers: new Headers([['content-type', 'application/json']]),
        text: async () => '',
        blob: async () => new Blob(),
        arrayBuffer: async () => new ArrayBuffer(8)
      })

      const client = new HTTPClient()
      const response = await client.get('/empty')

      expect(response.body).toBeNull()
      expect(response.code).toBe(204)
    })

    it('fetch 遇到非 2xx 响应时应抛出 HTTPError', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        headers: new Headers([['content-type', 'application/json']]),
        text: async () => '{"message": "not found"}',
        blob: async () => new Blob(),
        arrayBuffer: async () => new ArrayBuffer(8)
      })

      const client = new HTTPClient()

      await expect(client.get('/missing')).rejects.toMatchObject({
        name: 'HTTPError',
        message: '请求失败，状态码: 404',
        code: 'NETWORK',
        response: expect.objectContaining({ code: 404, body: { message: 'not found' } })
      } satisfies Partial<HTTPError>)
    })
  })

  describe('插件系统', () => {
    it('应该能执行 beforeRequest 钩子', async () => {
      const beforeRequest = vi.fn(async ({ config }) => {
        return {
          config: { ...config, headers: { ...config.headers, 'X-Plugin': 'added-by-plugin' } }
        }
      })

      const client = new HTTPClient('/api', {
        plugins: [{ name: 'before-request', beforeRequest }]
      })

      await client.get('/users')

      expect(beforeRequest).toHaveBeenCalled()
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/users',
        expect.objectContaining({
          headers: expect.objectContaining({ 'X-Plugin': 'added-by-plugin' })
        })
      )
    })

    it('应该能执行 afterRespond 钩子', async () => {
      const afterRespond = vi.fn(async ({ response }) => {
        return { ...response, body: { ...response.body, modified: true } }
      })

      const client = new HTTPClient('/api', { plugins: [{ name: 'after-respond', afterRespond }] })

      const response = await client.get('/users')

      expect(afterRespond).toHaveBeenCalled()
      expect(response.body).toHaveProperty('modified', true)
    })

    it('应该能按顺序执行多个插件', async () => {
      const order: number[] = []

      const plugin1 = {
        name: 'plugin-1',
        beforeRequest: vi.fn(async () => {
          order.push(1)
          return {}
        })
      }

      const plugin2 = {
        name: 'plugin-2',
        beforeRequest: vi.fn(async () => {
          order.push(2)
          return {}
        })
      }

      const client = new HTTPClient('/api', { plugins: [plugin1, plugin2] })

      await client.get('/users')

      expect(order).toEqual([1, 2])
    })

    it('请求失败时应触发 onError 钩子', async () => {
      const onError = vi.fn()
      const networkError = new Error('fetch failed')
      mockFetch.mockRejectedValueOnce(networkError)

      const client = new HTTPClient('/api', { plugins: [{ name: 'on-error', onError }] })

      await expect(client.get('/users')).rejects.toThrow('网络错误')

      expect(onError).toHaveBeenCalledTimes(1)
      expect(onError.mock.calls[0]?.[1]).toMatchObject({
        url: '/api/users',
        config: expect.objectContaining({ method: 'GET' })
      })
    })
  })

  describe('URL 处理', () => {
    it('应该保留传入 URL 的编码状态', async () => {
      const client = new HTTPClient()
      const encodedUrl = encodeURIComponent('/users/张三')

      await client.get(encodedUrl)

      expect(mockFetch).toHaveBeenCalledWith(`/${encodedUrl}`, expect.any(Object))
    })

    it('完整 URL 应保留编码路径', async () => {
      const client = new HTTPClient('/api')

      await client.get('https://example.com/%E8%B5%84%E6%BA%90')

      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/%E8%B5%84%E6%BA%90',
        expect.any(Object)
      )
    })

    it('应该能正确拼接路径', async () => {
      const client = new HTTPClient('/api/')
      await client.get('/users')

      expect(mockFetch).toHaveBeenCalledWith('/api/users', expect.any(Object))
    })

    it('空 url 不应额外追加斜杠', async () => {
      const root = new HTTPClient('')
      await root.get('')
      expect(mockFetch).toHaveBeenCalledWith('', expect.any(Object))

      const prefixed = new HTTPClient('/api')
      await prefixed.get('')
      expect(mockFetch).toHaveBeenCalledWith('/api', expect.any(Object))
    })

    it('数组查询参数应重复 key 并忽略 undefined', async () => {
      const client = new HTTPClient()

      await client.get('/users', { query: { tag: ['a', 'b'], skip: undefined, empty: null } })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/users?tag=a&tag=b&empty=null'),
        expect.any(Object)
      )
    })

    it('origin 拼接无前导斜杠的 prefix 时补上斜杠', async () => {
      const client = new HTTPClient('api', { origin: 'https://example.com/' })
      await client.get('users')

      expect(mockFetch).toHaveBeenCalledWith('https://example.com/api/users', expect.any(Object))
    })

    it('URL query 中的 https:// 不被破坏', async () => {
      const client = new HTTPClient('/api')
      await client.get('/search?redirect=https://example.com/cb')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/search?redirect=https://example.com/cb',
        expect.any(Object)
      )
    })

    it('beforeRequest 修改 config.query 会生效', async () => {
      const client = new HTTPClient('/api', {
        plugins: [
          {
            name: 'add-query',
            beforeRequest({ config }) {
              return { config: { ...config, query: { ...config.query, injected: '1' } } }
            }
          }
        ]
      })

      await client.get('/users', { query: { page: '2' } })

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/users?page=2&injected=1'),
        expect.any(Object)
      )
    })

    it('URL 带 #hash 时 query 插入到 # 之前', async () => {
      const client = new HTTPClient('/api')
      await client.get('/page?x=1#section', { query: { y: '2' } })

      expect(mockFetch).toHaveBeenCalledWith('/api/page?x=1&y=2#section', expect.any(Object))

      mockFetch.mockClear()
      await client.get('/page#section', { query: { y: '2' } })

      expect(mockFetch).toHaveBeenCalledWith('/api/page?y=2#section', expect.any(Object))
    })
  })

  describe('signal 与超时', () => {
    it('per-request signal 中止时抛出 ABORTED', async () => {
      mockFetch.mockImplementation((_url, init) => {
        return new Promise((_resolve, reject) => {
          const sig = (init as RequestInit).signal
          if (!sig) {
            reject(new Error('no signal'))
            return
          }
          const onAbort = (): void => {
            const err = new Error('aborted')
            err.name = 'AbortError'
            reject(err)
          }
          if (sig.aborted) {
            onAbort()
            return
          }
          sig.addEventListener('abort', onAbort)
        })
      })

      const client = new HTTPClient()
      const ac = new AbortController()
      const p = client.get('/users', { signal: ac.signal })
      ac.abort()

      await expect(p).rejects.toMatchObject({ name: 'HTTPError', code: 'ABORTED' })
    })

    it('超时触发 TIMEOUT，不与外部 signal 语义混淆', async () => {
      vi.useFakeTimers()
      mockFetch.mockImplementation((_url, init) => {
        return new Promise((_resolve, reject) => {
          const sig = (init as RequestInit).signal
          if (!sig) {
            reject(new Error('no signal'))
            return
          }
          const onAbort = (): void => {
            const err = new Error('aborted')
            err.name = 'AbortError'
            reject(err)
          }
          if (sig.aborted) {
            onAbort()
            return
          }
          sig.addEventListener('abort', onAbort)
        })
      })

      const client = new HTTPClient()
      const p = client.get('/slow', { timeout: 80 })
      const assertRejected = expect(p).rejects.toMatchObject({ name: 'HTTPError', code: 'TIMEOUT' })

      await vi.advanceTimersByTimeAsync(80)
      await assertRejected
      vi.useRealTimers()
    })
  })

  describe('XSRF 防护', () => {
    const origLocation = globalThis.location
    const origDocument = globalThis.document

    afterEach(() => {
      // @ts-expect-error restore
      globalThis.location = origLocation
      // @ts-expect-error restore
      globalThis.document = origDocument
    })

    it('同域请求自动从 cookie 读取 XSRF-TOKEN 并设置 X-XSRF-TOKEN', async () => {
      // @ts-expect-error mock location
      globalThis.location = {
        protocol: 'https:',
        host: 'example.com',
        href: 'https://example.com/'
      }
      // @ts-expect-error mock document
      globalThis.document = { cookie: 'XSRF-TOKEN=abc123; other=value' }

      const client = new HTTPClient()
      await client.post('/api', { name: 'test' })

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit]
      const h = init.headers as Record<string, string>
      expect(h['X-XSRF-TOKEN']).toBe('abc123')
    })

    it('跨域请求不自动设置 XSRF token', async () => {
      // @ts-expect-error mock location
      globalThis.location = {
        protocol: 'https:',
        host: 'example.com',
        href: 'https://example.com/'
      }
      // @ts-expect-error mock document
      globalThis.document = { cookie: 'XSRF-TOKEN=abc123; other=value' }

      const client = new HTTPClient()
      await client.post('https://other.com/api', { name: 'test' })

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit]
      const h = init.headers as Record<string, string>
      expect(h['X-XSRF-TOKEN']).toBeUndefined()
    })

    it('自定义 xsrfCookieName 和 xsrfHeaderName', async () => {
      // @ts-expect-error mock location
      globalThis.location = {
        protocol: 'http:',
        host: 'localhost:3000',
        href: 'http://localhost:3000/'
      }
      // @ts-expect-error mock document
      globalThis.document = { cookie: 'csrf-token=xyz; other=value' }

      const client = new HTTPClient('', {
        xsrfCookieName: 'csrf-token',
        xsrfHeaderName: 'X-CSRF-Token'
      })
      await client.get('/api')

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit]
      const h = init.headers as Record<string, string>
      expect(h['X-CSRF-Token']).toBe('xyz')
    })

    it('无对应 cookie 时不设置 header', async () => {
      // @ts-expect-error mock location
      globalThis.location = {
        protocol: 'https:',
        host: 'example.com',
        href: 'https://example.com/'
      }
      // @ts-expect-error mock document
      globalThis.document = { cookie: 'other=value' }

      const client = new HTTPClient()
      await client.get('/api')

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit]
      const h = init.headers as Record<string, string>
      expect(h['X-XSRF-TOKEN']).toBeUndefined()
    })

    it('cookie 非法编码时不崩溃并回退原始值', async () => {
      // @ts-expect-error mock location
      globalThis.location = {
        protocol: 'https:',
        host: 'example.com',
        href: 'https://example.com/'
      }
      // @ts-expect-error mock document
      globalThis.document = { cookie: 'XSRF-TOKEN=%E0%A4%A' }

      const client = new HTTPClient()
      await client.get('/api')

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit]
      const h = init.headers as Record<string, string>
      expect(h['X-XSRF-TOKEN']).toBe('%E0%A4%A')
    })

    it('已显式设置 XSRF 头（不同大小写）时不覆盖', async () => {
      // @ts-expect-error mock location
      globalThis.location = {
        protocol: 'https:',
        host: 'example.com',
        href: 'https://example.com/'
      }
      // @ts-expect-error mock document
      globalThis.document = { cookie: 'XSRF-TOKEN=from-cookie' }

      const client = new HTTPClient()
      await client.get('/api', { headers: { 'x-xsrf-token': 'manual' } })

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit]
      const h = init.headers as Record<string, string>
      expect(h['x-xsrf-token']).toBe('manual')
      expect(h['X-XSRF-TOKEN']).toBeUndefined()
    })
  })

  describe('mergeRequestConfig', () => {
    it('headers/query 对象合并且 undefined 不清空已有字段', () => {
      const base: Parameters<typeof mergeRequestConfig>[0] = {
        method: 'GET',
        timeout: 5000,
        headers: { a: '1', b: '2' },
        query: { x: 1, y: 2 }
      }
      const patch = { headers: { b: '3', c: '4' }, query: { y: 9 }, timeout: 100 }
      const m = mergeRequestConfig(base, patch)
      expect(m.headers).toEqual({ a: '1', b: '3', c: '4' })
      expect(m.query).toEqual({ x: 1, y: 9 })
      expect(m.timeout).toBe(100)
    })
  })

  describe('afterRespond client.request 重试与 onError 恢复', () => {
    it('afterRespond 通过 client.request 重试时 mockFetch 调用 2 次', async () => {
      let n = 0
      const afterRespond = vi.fn(async ({ client, originalUrl, originalConfig }) => {
        n += 1
        if (n === 1) {
          return client.request(originalUrl, originalConfig)
        }
        return undefined
      })

      const client = new HTTPClient('', { plugins: [{ name: 'retry-ctx', afterRespond }] })
      await client.get('/users')

      expect(mockFetch).toHaveBeenCalledTimes(2)
    })

    it('client.request 重试合并 headers/query/timeout 符合规则', async () => {
      let n = 0
      const afterRespond = vi.fn(async ({ client, originalUrl, originalConfig }) => {
        n += 1
        if (n === 1) {
          return client.request(originalUrl, {
            ...originalConfig,
            headers: { ...originalConfig.headers, 'X-R': 'retry' },
            query: { ...originalConfig.query, q: '1' },
            timeout: 9999
          })
        }
        return undefined
      })

      const client = new HTTPClient('', {
        plugins: [{ name: 'retry-merge', afterRespond }],
        headers: { 'X-Base': 'b' },
        timeout: 100
      })

      await client.get('/api', { headers: { 'X-Req': 'r' }, timeout: 200, query: { a: '0' } })

      const second = mockFetch.mock.calls[1] as [string, RequestInit]
      expect(second[0]).toContain('q=1')
      expect(second[0]).toContain('a=0')
      const h = second[1].headers as Record<string, string>
      expect(h['X-Base']).toBe('b')
      expect(h['X-Req']).toBe('r')
      expect(h['X-R']).toBe('retry')
    })

    it('onError 返回 HTTPResponse 时 request 不抛错', async () => {
      mockFetch.mockRejectedValueOnce(new Error('boom'))
      const recovered = { body: { ok: true }, code: 200, headers: {} }
      const onError = vi.fn(() => recovered)

      const client = new HTTPClient('', { plugins: [{ name: 'recover', onError }] })
      const res = await client.get('/x')

      expect(res).toEqual(recovered)
      expect(onError).toHaveBeenCalledTimes(1)
    })

    it('onError 首个恢复结果不被后续插件覆盖且后续仍执行', async () => {
      mockFetch.mockRejectedValueOnce(new Error('boom'))
      const first = { body: { which: 'first' }, code: 200, headers: {} }
      const second = { body: { which: 'second' }, code: 201, headers: {} }
      const side = vi.fn()
      const client = new HTTPClient('', {
        plugins: [
          { name: 'recover-first', onError: () => first },
          {
            name: 'recover-second',
            onError: () => {
              side()
              return second
            }
          }
        ]
      })

      const res = await client.get('/x')
      expect(res.body).toEqual({ which: 'first' })
      expect(side).toHaveBeenCalledTimes(1)
    })

    it('onError 抛异常时应直接抛出插件错误', async () => {
      mockFetch.mockRejectedValueOnce(new Error('boom'))
      const pluginError = new Error('plugin error')

      const client = new HTTPClient('', {
        plugins: [
          {
            name: 'throw-on-error',
            onError() {
              throw pluginError
            }
          }
        ]
      })

      await expect(client.get('/x')).rejects.toBe(pluginError)
    })

    it('ClientConfig 全局默认值会传递到单次请求', async () => {
      const onDownloadProgress = vi.fn()
      const controller = new AbortController()

      const client = new HTTPClient('/api', {
        timeout: 42,
        credentials: false,
        responseType: 'text',
        signal: controller.signal,
        onDownloadProgress
      })

      await client.get('/users')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/users',
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      )
    })

    it('group 继承 ClientConfig 中的 responseType / signal / progress', async () => {
      const onDownloadProgress = vi.fn()
      const controller = new AbortController()

      const parent = new HTTPClient('/api', {
        responseType: 'text',
        signal: controller.signal,
        onDownloadProgress
      })
      const child = parent.group('/v1')

      await child.get('/users')

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/v1/users',
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      )
    })

    it('getRequestConfig 传入 undefined 不覆盖客户端默认值', async () => {
      const controller = new AbortController()
      const onDownloadProgress = vi.fn()
      const onUploadProgress = vi.fn()

      let capturedUrl = ''
      let capturedConfig: RequestConfig | undefined
      class CaptureEngine extends HttpEngine {
        async request<T = any>(url: string, config: RequestConfig = {}): Promise<HTTPResponse<T>> {
          capturedUrl = url
          capturedConfig = config
          return { body: null as T, code: 200, headers: {} }
        }
        abort(): void {}
      }
      const engine = new CaptureEngine()

      const client = new HTTPClient('/api', {
        engine,
        timeout: 5000,
        credentials: false,
        headers: { 'X-Default': '1' },
        responseType: 'text',
        signal: controller.signal,
        onUploadProgress,
        onDownloadProgress,
        xsrfCookieName: 'X-CSRF',
        xsrfHeaderName: 'X-CSRF-Token'
      })

      await client.get('/users', {
        timeout: undefined,
        credentials: undefined,
        headers: undefined,
        responseType: undefined,
        signal: undefined,
        onUploadProgress: undefined,
        onDownloadProgress: undefined,
        xsrfCookieName: undefined,
        xsrfHeaderName: undefined
      })

      expect(capturedUrl).toBe('/api/users')
      expect(capturedConfig).toMatchObject({
        timeout: 5000,
        credentials: false,
        responseType: 'text',
        signal: controller.signal,
        onUploadProgress,
        onDownloadProgress,
        xsrfCookieName: 'X-CSRF',
        xsrfHeaderName: 'X-CSRF-Token',
        headers: { 'X-Default': '1' }
      })
    })

    it('成功路径 afterRespond 抛带 response 的 HTTPError 不重入 afterRespond 且触发 onError', async () => {
      const afterRespond = vi.fn(() => {
        throw new HTTPError('bad respond', {
          code: 'PARSE',
          response: { body: null, code: 404, headers: {} }
        })
      })
      const onError = vi.fn()

      const client = new HTTPClient('', {
        plugins: [
          { name: 'throw-after', afterRespond },
          { name: 'on-error', onError }
        ]
      })

      await expect(client.get('/x')).rejects.toMatchObject({ message: 'bad respond' })
      expect(afterRespond).toHaveBeenCalledTimes(1)
      expect(onError).toHaveBeenCalledTimes(1)
    })

    it('TokenPlugin 重试仍 401 时 onError 只触发一次', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        headers: new Headers([['content-type', 'application/json']]),
        text: async () => '{}',
        blob: async () => new Blob(),
        arrayBuffer: async () => new ArrayBuffer(8)
      })
      const onError = vi.fn()

      const client = new HTTPClient('', {
        plugins: [
          TokenPlugin({
            getter: () => 'access',
            onRefresh: async () => {},
            shouldRefresh: (res) => res.code === 401,
            maxRetries: 1
          }),
          { name: 'on-error', onError }
        ]
      })

      await expect(client.get('/secure')).rejects.toMatchObject({ name: 'HTTPError' })
      expect(mockFetch).toHaveBeenCalledTimes(2)
      expect(onError).toHaveBeenCalledTimes(1)
    })

    it('TokenPlugin 401 重试成功后下游 afterRespond 只执行一次', async () => {
      let call = 0
      mockFetch.mockImplementation(() => {
        call += 1
        if (call === 1) {
          return Promise.resolve({
            ok: false,
            status: 401,
            headers: new Headers([['content-type', 'application/json']]),
            text: async () => '{}',
            blob: async () => new Blob(),
            arrayBuffer: async () => new ArrayBuffer(8)
          })
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          headers: new Headers([['content-type', 'application/json']]),
          text: async () => '{"message":"ok"}',
          blob: async () => new Blob(),
          arrayBuffer: async () => new ArrayBuffer(8)
        })
      })

      const transformAfter = vi.fn(async ({ response }: { response: HTTPResponse }) => ({
        ...response,
        body: { ...response.body, transformed: true }
      }))

      const client = new HTTPClient('', {
        plugins: [
          TokenPlugin({
            getter: () => 'access',
            onRefresh: async () => {},
            shouldRefresh: (res) => res.code === 401
          }),
          { name: 'transform', afterRespond: transformAfter }
        ]
      })

      const res = await client.get('/secure')
      expect(res.code).toBe(200)
      expect(res.body).toEqual({ message: 'ok', transformed: true })
      expect(transformAfter).toHaveBeenCalledTimes(1)
    })
  })
})
