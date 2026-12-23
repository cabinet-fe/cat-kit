#!/usr/bin/env bun
/**
 * 公开发版入口：
 * 本地只负责升版本、构建测试、提交并推送发版提交；
 * 推送后由 `.github/workflows/release.yml` 完成 npm 发布、打 tag 与 GitHub Release。
 *
 * 用法：
 *   bun run release            # 正式发版
 *   bun run release -- --dry-run  # 演练到构建与打包校验后恢复工作区
 *   bun run release -- --help     # 打印帮助
 */

import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(__dirname, '..')
const CHANGESET_DIR = join(REPO_ROOT, '.changeset')
const RELEASE_BRANCH = 'main'
const NPM_REGISTRY = 'https://registry.npmjs.org'
const DEP_FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies'
] as const

type CliArgs = { dryRun: boolean; help: boolean }

type PackageInfo = { dir: string; name: string; version: string; private: boolean }

type ChangedPackage = { name: string; version: string; dir: string }

type RunResult = { code: number; stdout: string; stderr: string }

class ReleaseFailure extends Error {
  constructor(
    message: string,
    readonly extra: string | null = null
  ) {
    super(message)
  }
}

const completed: string[] = []
let phase: 'precheck' | 'version' | 'build' | 'commit' | 'push' | 'done' = 'precheck'
let dirtyByRelease = false

function parseArgs(argv: readonly string[]): CliArgs {
  const args: CliArgs = { dryRun: false, help: false }
  for (const token of argv) {
    if (token === '--') {
      continue
    } else if (token === '--dry-run') {
      args.dryRun = true
    } else if (token === '--help' || token === '-h') {
      args.help = true
    } else {
      throw new ReleaseFailure(`未知参数: ${token}`)
    }
  }
  return args
}

function printHelp(): void {
  console.log(`用法：bun run release -- [flags]

flags：
  --dry-run      执行检查、升版本、构建与打包校验后恢复工作区（不提交、不推送）
  -h, --help     打印本帮助

发版提交推送后，由 GitHub Actions 的 release workflow 发布到 npm、打 tag 并创建 GitHub Release。`)
}

function run(cmd: string, args: readonly string[], cwd = REPO_ROOT): RunResult {
  const res = spawnSync(cmd, args as string[], { cwd, encoding: 'utf8' })
  return {
    code: res.status ?? -1,
    stdout: typeof res.stdout === 'string' ? res.stdout : '',
    stderr: typeof res.stderr === 'string' ? res.stderr : ''
  }
}

function runInherit(cmd: string, args: readonly string[], cwd = REPO_ROOT): number {
  const res = spawnSync(cmd, args as string[], { cwd, stdio: 'inherit' })
  return res.status ?? -1
}

function fail(message: string, extra: string | null = null): never {
  throw new ReleaseFailure(message, extra)
}

function restoreWorktree(): void {
  const restore = run('git', ['restore', '--staged', '--worktree', '.'])
  if (restore.code !== 0) {
    console.warn('[release] ! git restore 失败，请手动检查工作区', restore.stderr)
  }
  const clean = run('git', ['clean', '-fd'])
  if (clean.code !== 0) {
    console.warn('[release] ! git clean -fd 失败，请手动检查工作区', clean.stderr)
  }
  dirtyByRelease = false
}

function listChangesetFiles(): string[] {
  return readdirSync(CHANGESET_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'README.md')
    .map((entry) => join(CHANGESET_DIR, entry.name))
}

function listWorkspaceDirs(): string[] {
  const rootPkg = JSON.parse(readFileSync(join(REPO_ROOT, 'package.json'), 'utf8')) as {
    workspaces?: string[]
  }
  const dirs: string[] = []
  for (const pattern of rootPkg.workspaces ?? []) {
    if (pattern.endsWith('/*')) {
      const parent = join(REPO_ROOT, pattern.slice(0, -2))
      for (const entry of readdirSync(parent, { withFileTypes: true })) {
        if (entry.isDirectory()) dirs.push(join(parent, entry.name))
      }
    } else {
      dirs.push(join(REPO_ROOT, pattern))
    }
  }
  return dirs
}

function readPackages(): PackageInfo[] {
  const packages: PackageInfo[] = []
  for (const dir of listWorkspaceDirs()) {
    let raw: string
    try {
      raw = readFileSync(join(dir, 'package.json'), 'utf8')
    } catch {
      continue
    }
    const pkg = JSON.parse(raw) as { name?: string; version?: string; private?: boolean }
    if (!pkg.name || !pkg.version) continue
    packages.push({ dir, name: pkg.name, version: pkg.version, private: pkg.private === true })
  }
  return packages.sort((a, b) => a.name.localeCompare(b.name))
}

function ensureCleanWorktree(): void {
  const result = run('git', ['status', '--porcelain'])
  if (result.code !== 0) fail(`git status 失败（exit ${result.code}）`, result.stderr)
  if (result.stdout.trim()) {
    fail('工作区非干净，请先提交或暂存变更：', result.stdout)
  }
}

function ensureBranchAndUpToDate(): void {
  const branchResult = run('git', ['rev-parse', '--abbrev-ref', 'HEAD'])
  if (branchResult.code !== 0)
    fail(`git rev-parse 失败（exit ${branchResult.code}）`, branchResult.stderr)
  const branch = branchResult.stdout.trim()
  if (branch !== RELEASE_BRANCH) {
    fail(`当前分支为 ${branch}，release 仅允许在 ${RELEASE_BRANCH} 执行`)
  }

  const fetch = run('git', ['fetch', 'origin', RELEASE_BRANCH, '--quiet'])
  if (fetch.code !== 0) fail(`git fetch origin ${RELEASE_BRANCH} 失败`, fetch.stderr)

  const count = run('git', [
    'rev-list',
    '--left-right',
    '--count',
    `HEAD...origin/${RELEASE_BRANCH}`
  ])
  if (count.code !== 0) fail('git rev-list 失败', count.stderr)
  const [aheadRaw = '0', behindRaw = '0'] = count.stdout.trim().split(/\s+/)
  const ahead = Number.parseInt(aheadRaw, 10)
  const behind = Number.parseInt(behindRaw, 10)
  if (behind > 0 || (ahead > 0 && behind > 0)) {
    fail(
      `本地与 origin/${RELEASE_BRANCH} 不一致（ahead ${ahead}, behind ${behind}），请先 git pull --rebase`
    )
  }
}

function ensureAllPublishablePackagesExist(packages: readonly PackageInfo[]): void {
  for (const pkg of packages) {
    if (pkg.private) continue
    const result = run('npm', ['view', pkg.name, 'name', '--registry', NPM_REGISTRY])
    if (result.code !== 0 || result.stdout.trim() !== pkg.name) {
      fail(
        `可发布包 ${pkg.name} 不存在于 npmjs，请先完成新包首发并配置 trusted publishing`,
        result.stderr.trim() || null
      )
    }
  }
}

function printChangedVersions(
  before: ReadonlyMap<string, string>,
  changed: readonly ChangedPackage[]
): void {
  console.log('[release] 版本变化：')
  for (const pkg of changed) {
    console.log(`  - ${pkg.name}: ${before.get(pkg.name)} -> ${pkg.version}`)
  }
}

function ensureVersionsAvailable(changed: readonly ChangedPackage[]): void {
  for (const pkg of changed) {
    const result = run('npm', [
      'view',
      `${pkg.name}@${pkg.version}`,
      'version',
      '--registry',
      NPM_REGISTRY
    ])
    if (result.stdout.trim() === pkg.version) {
      fail(
        `版本 ${pkg.name}@${pkg.version} 已在 npmjs 存在（版本号不可复用，请调整版本幅度后重试）`
      )
    }
  }
  completed.push('版本占用检查')
}

function verifyPackedManifests(changed: readonly ChangedPackage[]): void {
  for (const pkg of changed) {
    const tempDir = mkdtempSync(join(tmpdir(), 'cat-kit-release-'))
    try {
      const pack = run('bun', ['pm', 'pack', '--ignore-scripts', '--destination', tempDir], pkg.dir)
      if (pack.code !== 0) {
        fail(`打包演练失败: ${pkg.name}`, pack.stderr.trim() || pack.stdout.trim() || null)
      }
      const tarball = readdirSync(tempDir).find((name) => name.endsWith('.tgz'))
      if (!tarball) fail(`打包演练未生成 tarball: ${pkg.name}`)

      const extracted = run('tar', ['-xzOf', join(tempDir, tarball), 'package/package.json'])
      if (extracted.code !== 0)
        fail(`读取 tarball 内 package.json 失败: ${pkg.name}`, extracted.stderr)

      const manifest = JSON.parse(extracted.stdout) as Record<
        string,
        Record<string, string> | undefined
      >
      for (const field of DEP_FIELDS) {
        for (const [dep, spec] of Object.entries(manifest[field] ?? {})) {
          if (
            typeof spec === 'string' &&
            (spec.includes('workspace:') || spec.includes('catalog:'))
          ) {
            fail(`打包后 ${pkg.name} 的 ${field}.${dep} 仍残留协议: ${spec}`)
          }
        }
      }
    } finally {
      rmSync(tempDir, { recursive: true, force: true })
    }
  }
  completed.push('打包与依赖协议校验')
}

function buildCommitMessage(changed: readonly ChangedPackage[]): { title: string; body: string } {
  const versions = new Set(changed.map((pkg) => pkg.version))
  if (changed.length === 1 || versions.size === 1) {
    return { title: `chore(release): 发布 v${changed[0]!.version}`, body: '' }
  }
  if (changed.length <= 3) {
    return {
      title: `chore(release): 发布 ${changed.map((pkg) => `${pkg.name}@${pkg.version}`).join(', ')}`,
      body: ''
    }
  }
  return {
    title: `chore(release): 发布 ${changed.length} 个包`,
    body: changed.map((pkg) => `${pkg.name}@${pkg.version}`).join('\n')
  }
}

function reportFailure(error: unknown, restored: boolean): void {
  if (error instanceof ReleaseFailure) {
    console.error(`[release] ✗ ${error.message}`)
    if (error.extra) console.error(error.extra)
  } else if (error instanceof Error) {
    console.error(`[release] ✗ ${error.message}`)
  } else {
    console.error('[release] ✗ 未知错误', error)
  }
  if (completed.length > 0) {
    console.error('[release] 已完成步骤：')
    for (const step of completed) console.error(`  - ${step}`)
  }
  if (phase === 'push') {
    console.error(
      '[release] 推送失败：若远端有新提交，执行 `git pull --rebase` 后直接 `git push`，不要重跑本脚本。'
    )
  } else if (restored) {
    console.error('[release] 工作区已恢复到起始状态，修复原因后可直接重跑。')
  } else {
    console.error('[release] 修复原因后可直接重跑。')
  }
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    printHelp()
    return
  }

  phase = 'precheck'
  console.log('[release] 阶段 1/6：前置检查')
  ensureCleanWorktree()
  ensureBranchAndUpToDate()
  const beforePackages = readPackages()
  ensureAllPublishablePackagesExist(beforePackages)
  const changesetFiles = listChangesetFiles()
  if (changesetFiles.length === 0) {
    console.error('[release] 没有待发布的改动（.changeset/*.md 为空）')
    process.exit(1)
  }
  const beforeVersions = new Map(beforePackages.map((pkg) => [pkg.name, pkg.version]))
  completed.push('前置检查')

  phase = 'version'
  console.log('[release] 阶段 2/6：升版本（changeset version + bun install）')
  dirtyByRelease = true
  if (runInherit('bunx', ['changeset', 'version']) !== 0) fail('`changeset version` 失败')
  if (runInherit('bun', ['install']) !== 0) fail('`bun install` 失败')

  const afterPackages = readPackages()
  const changed: ChangedPackage[] = afterPackages
    .filter((pkg) => !pkg.private && beforeVersions.get(pkg.name) !== pkg.version)
    .map((pkg) => ({ name: pkg.name, version: pkg.version, dir: pkg.dir }))
  if (changed.length === 0)
    fail('`changeset version` 未产生任何可发布包的版本变化（没有待发布的改动）')
  printChangedVersions(beforeVersions, changed)
  completed.push('执行 changeset version + bun install')

  phase = 'build'
  console.log('[release] 阶段 3/6：版本占用检查')
  ensureVersionsAvailable(changed)

  console.log('[release] 阶段 4/6：构建、测试与打包校验')
  if (runInherit('bun', ['run', 'test']) !== 0) fail('`bun run test` 失败')
  completed.push('运行测试（bun run test）')
  if (runInherit('bun', ['run', 'build:packages']) !== 0) fail('`bun run build:packages` 失败')
  completed.push('构建所有包（bun run build:packages）')
  verifyPackedManifests(changed)

  if (args.dryRun) {
    console.log('[release] (dry-run) 将提交的文件：')
    const status = run('git', ['status', '--porcelain'])
    for (const line of status.stdout.trim().split('\n')) {
      if (line) console.log(`  ${line}`)
    }
    console.log('[release] (dry-run) 恢复工作区')
    restoreWorktree()
    return
  }

  phase = 'commit'
  console.log('[release] 阶段 5/6：提交发版产物')
  if (runInherit('git', ['add', '-A']) !== 0) fail('git add 失败')
  const staged = run('git', ['diff', '--cached', '--name-only'])
  if (staged.code !== 0) fail('git diff --cached 失败', staged.stderr)
  const stagedFiles = staged.stdout.trim().split('\n').filter(Boolean)
  if (stagedFiles.length === 0) fail('暂存区无变更，changeset version 可能未产生差异')
  console.log('[release] 暂存文件：')
  for (const file of stagedFiles) console.log(`  - ${file}`)

  const message = buildCommitMessage(changed)
  const commitArgs = ['commit', '-m', message.title]
  if (message.body) commitArgs.push('-m', message.body)
  if (runInherit('git', commitArgs) !== 0) fail('git commit 失败')
  dirtyByRelease = false
  completed.push('创建发版提交')

  phase = 'push'
  console.log('[release] 阶段 6/6：推送（push 后远端 Actions 自动发布）')
  if (runInherit('git', ['push', 'origin', `HEAD:${RELEASE_BRANCH}`]) !== 0) fail('git push 失败')
  completed.push('推送发版提交')

  phase = 'done'
  const head = run('git', ['rev-parse', '--short', 'HEAD'])
  console.log('\n[release] ✓ 已推送发版提交，远端 release workflow 将自动发布')
  console.log(`  分支:   ${RELEASE_BRANCH}`)
  console.log(`  提交:   ${head.stdout.trim()}`)
  console.log(`  发布:   ${changed.map((pkg) => `${pkg.name}@${pkg.version}`).join(', ')}`)
  console.log('  查看:   https://github.com/cabinet-fe/cat-kit/actions/workflows/release.yml')
}

main().catch((error: unknown) => {
  const restored = dirtyByRelease
  if (dirtyByRelease) restoreWorktree()
  reportFailure(error, restored)
  process.exit(1)
})
