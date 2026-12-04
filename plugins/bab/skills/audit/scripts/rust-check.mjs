#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const invoke = (root, command, args) => {
  const result = spawnSync(command, args, { cwd: root, env: { ...process.env, RUSTUP_AUTO_INSTALL: '0' },
    encoding: 'utf8', shell: false, timeout: 120000, maxBuffer: 2 * 1024 * 1024 })
  return { command, args, exitCode: result.status, stdout: result.stdout ?? '', stderr: result.stderr ?? '',
    error: result.error?.message ?? (result.signal ? `실행 신호: ${result.signal}` : undefined) }
}

/** 도구·lockfile과 실제 Cargo 검사 결과를 기록합니다. @see wiki/unit/rust/checkRustProject.md */
export function checkRustProject(root) {
  const directory = resolve(root)
  if (!statSync(directory, { throwIfNoEntry: false })?.isDirectory() || !statSync(join(directory, 'Cargo.toml'), { throwIfNoEntry: false })?.isFile()) {
    throw new Error('Cargo.toml이 있는 프로젝트 디렉터리가 필요합니다')
  }
  const report = { root: directory, status: 'incomplete', tools: [], checks: [], reason: '' }
  if (!statSync(join(directory, 'Cargo.lock'), { throwIfNoEntry: false })?.isFile()) return { ...report, reason: 'Cargo.lock이 없습니다. 프로젝트 절차에 따라 먼저 준비해야 합니다' }
  for (const [command, args] of [['cargo', ['--version']], ['rustc', ['--version']], ['cargo', ['fmt', '--version']], ['cargo', ['clippy', '--version']]]) {
    const record = invoke(directory, command, args)
    report.tools.push(record)
    if (record.error || record.exitCode !== 0) return { ...report, reason: '필요한 Rust 도구를 실행하지 못했습니다' }
  }
  const commands = [
    ['fmt', '--all', '--', '--check'],
    ['clippy', '--workspace', '--all-targets', '--locked', '--offline', '--', '-D', 'warnings'],
    ['test', '--workspace', '--locked', '--offline'],
  ]
  report.checks = commands.map((args) => invoke(directory, 'cargo', args))
  report.status = report.checks.some((record) => !record.error && record.exitCode !== 0) ? 'fail'
    : report.checks.some((record) => record.error) ? 'incomplete' : 'pass'
  if (report.status === 'incomplete') report.reason = '검사 실행을 완료하지 못했습니다'
  return report
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const [root, option, ...extra] = process.argv.slice(2)
    if (!root || (option !== undefined && option !== '--json') || extra.length) throw new Error('사용법: rust-check.mjs <Cargo 프로젝트 루트> [--json]')
    const report = checkRustProject(root)
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
    process.exitCode = { pass: 0, fail: 1, incomplete: 4 }[report.status]
  } catch (error) {
    process.stderr.write(`Rust 실행 검사 오류: ${error.message}\n`)
    process.exitCode = 2
  }
}
