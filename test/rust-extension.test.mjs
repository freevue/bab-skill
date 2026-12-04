import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { readRust } from '../plugins/bab/ci/drift/rust.mjs'
import { readUnitUsage } from '../plugins/bab/ci/drift/usage.mjs'
import { fixture } from './helpers/drift-fixture.mjs'

const script = new URL('../plugins/bab/skills/audit/scripts/rust-check.mjs', import.meta.url).pathname
const project = (context, { lock = true, fail = '', tools = true } = {}) => {
  const root = mkdtempSync(join(process.cwd(), '.bab-test-native-'))
  context.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'bin'))
  writeFileSync(join(root, 'Cargo.toml'), '[package]\nname="sample"\nversion="0.1.0"')
  if (lock) writeFileSync(join(root, 'Cargo.lock'), 'version = 4')
  if (tools) for (const name of ['cargo', 'rustc']) writeFileSync(join(root, 'bin', name),
    `#!/bin/sh\nif [ "$RUSTUP_AUTO_INSTALL" != "0" ]; then exit 9; fi\nprintf '%s\\n' "$*"\nif [ "$1" = "${fail}" ] && [ "$2" != "--version" ]; then exit 1; fi\n`, { mode: 0o700 })
  const run = () => spawnSync(process.execPath, [script, root, '--json'], {
    encoding: 'utf8', env: { ...process.env, PATH: join(root, 'bin') },
  })
  return { root, run }
}

test('FT-rust-native-01: inherent impl의 공개 메서드와 수신자를 읽는다', () => {
  const result = readRust('pub struct Counter { value: i32 } impl Counter { pub fn get(&self) -> i32 { self.value } fn change(&mut self, value: i32) { self.value = value; } }')
  assert.equal(result.error, undefined)
  assert.equal(result.functions.get('Counter::get').public, true)
  assert.deepEqual(result.functions.get('Counter::get').params, [{ name: 'self', type: '&Self' }])
  assert.equal(result.functions.get('Counter::change').public, false)
})

test('FT-rust-native-01~02: 그룹 use·외부 mod와 명시 타입 수신자는 파일을 구별한다', () => {
  const text = 'mod model; use crate::model::{Counter, parse as read}; fn app(value: &Counter) { value.get(); read(); }'
  const parsed = readRust(text)
  assert.equal(parsed.error, undefined)
  assert.equal(parsed.featureError, undefined)
  assert.ok(parsed.references.has('crate::model::Counter::get'))
  const target = { name: 'unit/get.md', frontmatter: { name: 'Counter::get', code: ['src/model.rs'] } }
  const other = { name: 'unit/other.md', frontmatter: { name: 'Counter::get', code: ['src/other.rs'] } }
  const usage = readUnitUsage('src/lib.rs', text, [target, other], parsed.usedNames)
  assert.deepEqual([...usage.used], [target.name])
})

test('FT-rust-native-02: 불명 수신자·trait·매크로는 미검증을 유지한다', () => {
  assert.ok(readRust('fn app() { value.get(); }').featureError)
  assert.ok(readRust('impl View for Counter { fn get(&self) {} }').error)
  assert.ok(readRust('fn app() { println!("sample"); }').featureError)
  assert.ok(readRust('fn app<Value>(value: Value) { value.get(); }').featureError)
  assert.ok(readRust('struct Counter; fn app(value: Counter) { let value = 1; value.get(); }').featureError)
  assert.ok(readRust('struct Counter; fn app<Counter>(value: Counter) { value.get(); }').featureError)
  for (const body of ['for value in others { value.get(); }', 'if let Some(value) = other { value.get(); }',
    'match other { Some(value) => value.get(), _ => 0 }', 'let call = |value: &Other| value.get();',
    'let call = &|value: &Other| value.get();', 'let call = loop { break |value: &Other| value.get(); };']) {
    const source = `struct Counter; fn app(value: &Counter, others: &[Other], other: Option<Other>) { ${body} }`
    assert.ok(readRust(source).featureError, source)
  }
})

test('FT-rust-native-01: 메서드 형상의 일치·불일치를 실제 CLI가 판정한다', (context) => {
  const sample = fixture(context)
  const signature = 'impl Counter { pub fn get(&self) -> i32 { self.value } }'
  sample.add({ name: 'Counter::get', extension: 'rs', tag: 'rust', code: ['src/model.rs'],
    signature, source: `struct Counter { value: i32 } ${signature}`, parameters: [['self', '&Self']], returnType: 'i32' })
  const result = sample.check()
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`)
  sample.write('src/model.rs', `struct Counter { value: i32 } ${signature.replace('-> i32', '-> u32')}`)
  const changed = sample.check()
  assert.equal(changed.status, 1, changed.stdout)
  assert.ok(JSON.parse(changed.stdout).items.some((entry) => entry.kind === '시그니처 불일치'))
})

test('FT-rust-native-06: 실제 Cargo fixture의 매크로 형상은 계속 미검증이다', (context) => {
  const sample = fixture(context)
  const source = readFileSync(new URL('./fixtures/rust-native/src/lib.rs', import.meta.url), 'utf8')
  sample.add({ extension: 'rs', tag: 'rust', source, signature: 'pub fn sample(value: i32) -> i32',
    parameters: [['value', 'i32']], returnType: 'i32' })
  const result = sample.check()
  assert.equal(result.status, 4, `${result.stdout}${result.stderr}`)
  assert.equal(JSON.parse(result.stdout).unverified[0].reason, 'unsupported-syntax')
})

test('FT-rust-native-03: 세 Cargo 검사와 도구·locked·offline 조건을 보존한다', (context) => {
  const result = project(context).run()
  assert.equal(result.status, 0, result.stderr)
  const report = JSON.parse(result.stdout)
  assert.equal(report.status, 'pass')
  assert.equal(report.checks.length, 3)
  assert.deepEqual(report.checks[0].args, ['fmt', '--all', '--', '--check'])
  assert.ok(report.checks[1].args.includes('--locked'))
  assert.ok(report.checks[2].args.includes('--offline'))
  assert.equal(report.tools.length, 4)
})

for (const changes of [{ lock: false }, { tools: false }]) {
  test(`FT-rust-native-04: 도구·lockfile 부재 ${JSON.stringify(changes)}`, (context) => {
    const result = project(context, changes).run()
    assert.equal(result.status, 4, result.stderr)
    assert.equal(JSON.parse(result.stdout).status, 'incomplete')
  })
}

test('FT-rust-native-04: 잘못된 프로젝트는 입력 오류다', () => {
  const result = spawnSync(process.execPath, [script, '/path/that/does/not/exist', '--json'], { encoding: 'utf8' })
  assert.equal(result.status, 2)
  assert.equal(result.stdout, '')
})

for (const fail of ['fmt', 'clippy', 'test']) {
  test(`FT-rust-native-05: ${fail} 실패를 보존한다`, (context) => {
    const result = project(context, { fail }).run()
    assert.equal(result.status, 1, result.stderr)
    assert.equal(JSON.parse(result.stdout).status, 'fail')
  })
}
