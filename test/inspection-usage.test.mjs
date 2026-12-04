import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readUnitUsage } from '../plugins/bab/ci/drift/usage.mjs'
import { extractUsedNames } from '../plugins/bab/ci/drift/relations.mjs'
import { readRust } from '../plugins/bab/ci/drift/rust.mjs'
import { detectDrift } from '../plugins/bab/ci/drift/detect.mjs'

const unit = (name, path, page = path) => ({ name: `unit/${page}.md`, type: 'unit', frontmatter: { name, code: [path] } })
const inspect = (path, text, units) => readUnitUsage(path, text, units,
  path.endsWith('.rs') ? readRust(text).usedNames : extractUsedNames(text))

test('FT-inspection-08: JS 상대 import는 이름과 파일을 함께 비교한다', () => {
  const expected = unit('parse', 'src/expected.ts')
  const other = unit('parse', 'src/other.ts')
  const result = inspect('src/app.ts', 'import { parse as read } from "./other.js"; read();', [expected, other])
  assert.deepEqual([...result.used], [other.name])
  assert.deepEqual(result.unverified, [])
})

test('FT-inspection-08: Rust 모듈 경로와 별칭을 대조하고 알 수 없으면 미검증이다', () => {
  const expected = unit('parse', 'src/expected.rs')
  const other = unit('parse', 'src/other.rs')
  const result = inspect('src/app.rs', 'use crate::other::parse as read; fn app() { read(); }', [expected, other])
  assert.deepEqual([...result.used], [other.name])
  assert.deepEqual(result.unverified, [])
  const unknown = inspect('src/app.rs', 'fn app() { external::parse(); }', [expected])
  assert.deepEqual([...unknown.used], [])
  assert.deepEqual(unknown.unverified, ['parse'])
})

test('FT-inspection-02~03: 문자열 속 import는 무시하고 템플릿 표현식의 실제 호출은 유지한다', () => {
  assert.deepEqual([...extractUsedNames('const example = "import { parse } from parser";')], [])
  assert.ok(extractUsedNames('const text = `문장 ${parse()}`;').has('parse'))
  assert.ok(extractUsedNames('const text = `${/}/.test(value) ? parse() : ""}`;').has('parse'))
  assert.deepEqual([...extractUsedNames('const text = `문장 parse()`;')], [])
})

test('FT-inspection-08: Rust self·super 경로는 현재 모듈을 기준으로 비교한다', () => {
  const current = unit('parse', 'src/group/child.rs')
  const parent = unit('parse', 'src/group.rs')
  const root = unit('parse', 'src/lib.rs')
  for (const [reference, expected] of [['self::parse', current], ['super::parse', parent], ['crate::parse', root]]) {
    const result = inspect('src/group/child.rs', `fn app() { ${reference}(); }`, [current, parent, root])
    assert.deepEqual([...result.used], [expected.name])
    assert.deepEqual(result.unverified, [])
  }
})

test('FT-inspection-08: 미확정 소스 관계는 검사 완료·해소 근거에 포함하지 않는다', () => {
  const target = unit('parse', 'src/parser.rs')
  target.text = '## 사용처\n[기능](../../feature/app.md)'
  const feature = { name: 'feature/app.md', type: 'feature', frontmatter: { code: ['src/app.rs'] },
    text: '## 구성 유닛\n[parse](../unit/src/parser.rs.md)' }
  const sources = { 'src/app.rs': 'fn app() { external::parse(); }', 'src/parser.rs': 'pub fn parse() {}' }
  const result = detectDrift({ pages: [target, feature], readSource: (path) => sources[path], structureIssues: [] })
  assert.ok(result.unverified.some((entry) => entry.target === 'wiki/feature/app.md' && entry.reason === 'unsupported-syntax'))
  assert.ok(!result.checkedTargets.includes('wiki/feature/app.md'))
  assert.ok(!result.checkedTargets.includes('src/app.rs'))
})
