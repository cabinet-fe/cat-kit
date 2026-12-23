/**
 * 获取当前运行环境
 *
 * 通过 `globalThis` 探测，避免直接引用未声明的全局。判定顺序：
 * 1. 若存在 `globalThis.window`（含 `undefined` 以外的占位），视为 `browser`。
 * 2. 否则若存在 `globalThis.process`，视为 `node`。
 *
 * 因此 Electron 等同时存在 `window` 与 Node `process` 时结果为 `browser`。若未来改为优先 `process`，属 breaking，须 major 与迁移说明。
 *
 * @returns 'browser' | 'node' | 'unknown'
 */
interface BrowserNavigatorLike {
  userAgent: string
  maxTouchPoints?: number
  msMaxTouchPoints?: number
}

interface BrowserWindowLike {
  navigator: BrowserNavigatorLike
}

interface NodeProcessLike {
  platform: string
  version: string
}

type EnvGlobalThis = typeof globalThis & {
  window?: BrowserWindowLike
  navigator?: BrowserNavigatorLike
  process?: NodeProcessLike
}

function getEnvGlobal(): EnvGlobalThis {
  return globalThis as EnvGlobalThis
}

export function getRuntime(): 'browser' | 'node' | 'unknown' {
  const g = getEnvGlobal()
  if (typeof g.window !== 'undefined') {
    return 'browser'
  }
  if (typeof g.process !== 'undefined') {
    return 'node'
  }
  return 'unknown'
}

/**
 * 判断是否在浏览器中运行
 * @returns 是否在浏览器中运行
 */
export function isInBrowser(): boolean {
  return getRuntime() === 'browser'
}

/**
 * 判断是否在node环境中运行
 * @returns 是否在node环境中运行
 */
export function isInNode(): boolean {
  return getRuntime() === 'node'
}

/**
 * 操作系统类型
 */
export type OSType = 'Windows' | 'Linux' | 'MacOS' | 'Android' | 'iOS' | 'Unknown'

/**
 * 获取操作系统类型
 * @returns 操作系统类型
 */
export function getOSType(): OSType {
  const g = getEnvGlobal()
  if (isInBrowser() && g.window) {
    const userAgent = g.window.navigator.userAgent.toLowerCase()

    // 移动设备检测
    if (/android/i.test(userAgent)) {
      return 'Android'
    }

    if (/iphone|ipad/i.test(userAgent)) {
      return 'iOS'
    }

    // 桌面系统检测
    if (/win/i.test(userAgent)) {
      return 'Windows'
    }

    if (/mac/i.test(userAgent)) {
      return 'MacOS'
    }

    if (/linux|x11/i.test(userAgent)) {
      return 'Linux'
    }
  }

  if (isInNode() && g.process) {
    const platform = g.process.platform

    if (platform === 'win32') {
      return 'Windows'
    }

    if (platform === 'darwin') {
      return 'MacOS'
    }

    if (platform === 'linux') {
      return 'Linux'
    }

    if (platform === 'android') {
      return 'Android'
    }
  }

  return 'Unknown'
}

/**
 * 设备类型
 */
export type DeviceType = 'Mobile' | 'Desktop' | 'Tablet' | 'Unknown'

/**
 * 获取设备类型
 * @returns 设备类型
 */
export function getDeviceType(): DeviceType {
  const g = getEnvGlobal()
  if (isInBrowser() && g.window) {
    const userAgent = g.window.navigator.userAgent.toLowerCase()

    // 检测是否为移动设备
    if (/android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent)) {
      return 'Mobile'
    }

    // 检测是否为平板设备
    if (
      /ipad|tablet|playbook|silk/i.test(userAgent) ||
      (/android/i.test(userAgent) && !/mobile/i.test(userAgent))
    ) {
      return 'Tablet'
    }

    // 默认为桌面设备
    return 'Desktop'
  }

  // 在 Node.js 环境中无法准确判断设备类型
  return 'Unknown'
}

/**
 * 浏览器类型
 */
export type BrowserType = 'Chrome' | 'Firefox' | 'Safari' | 'Edge' | 'IE' | 'Opera' | 'Unknown'

/**
 * 获取浏览器类型
 * @returns 浏览器类型
 */
export function getBrowserType(): BrowserType {
  const g = getEnvGlobal()
  if (!isInBrowser() || !g.window) {
    return 'Unknown'
  }

  const userAgent = g.window.navigator.userAgent

  if (/Edge/i.test(userAgent)) {
    return 'Edge'
  }

  if (/Chrome/i.test(userAgent) && !/Chromium|Edg/i.test(userAgent)) {
    return 'Chrome'
  }

  if (/Firefox/i.test(userAgent)) {
    return 'Firefox'
  }

  if (/Safari/i.test(userAgent) && !/Chrome|Chromium/i.test(userAgent)) {
    return 'Safari'
  }

  if (/MSIE|Trident/i.test(userAgent)) {
    return 'IE'
  }

  if (/Opera|OPR/i.test(userAgent)) {
    return 'Opera'
  }

  return 'Unknown'
}

/**
 * 获取浏览器版本
 * @returns 浏览器版本号或 null
 */
export function getBrowserVersion(): string | null {
  const g = getEnvGlobal()
  if (!isInBrowser() || !g.window) {
    return null
  }

  const userAgent = g.window.navigator.userAgent
  const browserType = getBrowserType()

  let match: RegExpMatchArray | null = null

  switch (browserType) {
    case 'Chrome':
      match = userAgent.match(/Chrome\/(\d+\.\d+)/)
      break
    case 'Firefox':
      match = userAgent.match(/Firefox\/(\d+\.\d+)/)
      break
    case 'Safari':
      match = userAgent.match(/Version\/(\d+\.\d+)/)
      break
    case 'Edge':
      match = userAgent.match(/Edg\/(\d+\.\d+)/) || userAgent.match(/Edge\/(\d+\.\d+)/)
      break
    case 'IE':
      match = userAgent.match(/MSIE (\d+\.\d+)/) || userAgent.match(/rv:(\d+\.\d+)/)
      break
    case 'Opera':
      match = userAgent.match(/OPR\/(\d+\.\d+)/) || userAgent.match(/Opera\/(\d+\.\d+)/)
      break
  }

  return match && match[1] ? match[1] : null
}

/**
 * 检查是否为移动设备
 * @returns 是否为移动设备
 */
export function isMobile(): boolean {
  return getDeviceType() === 'Mobile'
}

/**
 * 检查是否为平板设备
 * @returns 是否为平板设备
 */
export function isTablet(): boolean {
  return getDeviceType() === 'Tablet'
}

/**
 * 检查是否为桌面设备
 * @returns 是否为桌面设备
 */
export function isDesktop(): boolean {
  return getDeviceType() === 'Desktop'
}

/**
 * 检查是否支持触摸事件
 * @returns 是否支持触摸事件
 */
export function isTouchDevice(): boolean {
  const g = getEnvGlobal()
  if (!isInBrowser() || !g.window) {
    return false
  }

  const nav = g.navigator ?? g.window.navigator
  return (
    'ontouchstart' in g.window ||
    (nav.maxTouchPoints ?? 0) > 0 ||
    (nav.msMaxTouchPoints ?? 0) > 0
  )
}

/**
 * 获取 Node.js 版本
 * @returns Node.js 版本或 null
 */
export function getNodeVersion(): string | null {
  const g = getEnvGlobal()
  if (!isInNode() || !g.process) {
    return null
  }

  return g.process.version.slice(1) // 移除版本号前的 'v'
}

export type EnvironmentSummary =
  | {
      runtime: 'browser'
      os: OSType
      browser: BrowserType
      browserVersion: string | null
      device: DeviceType
      touchSupported: boolean
    }
  | { runtime: 'node'; os: OSType; nodeVersion: string | null }
  | { runtime: 'unknown'; os: OSType }

/**
 * 获取环境信息摘要
 * @returns 环境信息对象
 */
export function getEnvironmentSummary(): EnvironmentSummary {
  const runtime = getRuntime()
  const os = getOSType()

  if (runtime === 'browser') {
    return {
      runtime: 'browser',
      os,
      browser: getBrowserType(),
      browserVersion: getBrowserVersion(),
      device: getDeviceType(),
      touchSupported: isTouchDevice()
    }
  }

  if (runtime === 'node') {
    return { runtime: 'node', os, nodeVersion: getNodeVersion() }
  }

  return { runtime: 'unknown', os }
}
