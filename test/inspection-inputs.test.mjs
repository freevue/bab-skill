import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { parsePriority } from '../plugins/bab/ci/issue-sync.mjs'
import { pickNext, readWikiPaths } from '../plugins/bab/skills/sync/scripts/queue-next.mjs'
import { checkUndocumentedExports } from '../plugins/bab/ci/drift/detect.mjs'
import { extractDeclarations } from '../plugins/bab/ci/drift/source.mjs'
import { extractUsedNames } from '../plugins/bab/ci/drift/relations.mjs'
import { readRust } from '../plugins/bab/ci/drift/rust.mjs'
import { checkWiki, readPage } from '../plugins/bab/skills/audit/scripts/wiki-check.mjs'
import { buildBody } from '../plugins/bab/ci/drift/plan.mjs'

const labels = (...names) => names.map((name) => ({ name }))
const issue = (number, path, ...names) => ({ number, title: `작업 ${number}`, body: `# Wiki\n${path}`, labels: labels(...names) })

test('FT-inspection-01: 다른 파일의 동명이 공개 문서 누락을 숨기지 않는다', () => {
  const pages = [
    { type: 'unit', frontmatter: { name: 'parse', code: ['src/first.mjs'] } },
    { type: 'unit', frontmatter: { name: 'other', code: ['src/second.mjs'] } },
  ]
  const sources = { 'src/first.mjs': 'export function parse() {}', 'src/second.mjs': 'export function other() {}\nexport function parse() {}' }
  const items = checkUndocumentedExports(pages, (path) => sources[path])
  assert.deepEqual(items.map(({ target, kind }) => [target, kind]), [['src/second.mjs', '페이지 없는 export']])
})

test('FT-inspection-02~03: 리터럴의 가짜 코드를 빼고 실제 호출·나눗셈을 유지한다', () => {
  const source = 'export const pattern = /export function ghost()/;\nexport function real(value = "(") { return value / 2 / 3 }'
  assert.deepEqual([...extractDeclarations(source).keys()], ['real'])
  assert.deepEqual([...extractUsedNames('const text = "parse()"; const pattern = /parse()/; const template = `parse()`;')], [])
  assert.ok(extractUsedNames('import { parse as read } from "./parser.mjs"; read();').has('parse'))
  assert.match(extractDeclarations(source).get('real'), /value="\("/)
})

test('FT-inspection-04: 코드·주석의 중요도와 Wiki 예시를 제외한다', () => {
  const source = '```md\n# Priority\nP0\n# Wiki\nwiki/ghost.md\n```\n<!--\n# Priority\nP1\n-->\n# Priority\nP2\n# Wiki\nwiki/real.md'
  assert.equal(parsePriority(source), 'P2')
  assert.deepEqual(readWikiPaths(source), ['wiki/real.md'])
  assert.equal(parsePriority('~~~markdown\n# Priority\nP0\n~~~\n# Priority\nP3'), 'P3')
  assert.equal(parsePriority('````md\n```\n# Priority\nP0\n````\n# Priority\nP2'), 'P2')
})

test('FT-inspection-04: 예시의 제목과 TC는 실제 wiki 구조가 아니다', () => {
  const folder = mkdtempSync(join(process.cwd(), '.bab-test-inspection-'))
  try {
    mkdirSync(join(folder, 'unit'))
    writeFileSync(join(folder, 'index.md'), '## 유닛\n[예시](unit/demo.md)')
    writeFileSync(join(folder, 'unit/demo.md'), '---\nname: demo\ntype: unit\n---\n~~~md\n## 시그니처\n## 내부 로직\n## 사용법\n## 사용처\n## TC\n~~~')
    assert.equal(checkWiki(folder).filter(({ kind }) => kind === 'section').length, 5)
    writeFileSync(join(folder, 'unit/demo.md'), '## TC\n| UT-demo-01 | 실제 |\n~~~md\n| UT-demo-01 | 예시 |\n~~~\n<!--\n| UT-demo-01 | 주석 |\n-->')
    assert.deepEqual(readPage(folder)(join(folder, 'unit/demo.md')).tcIds, ['UT-demo-01'])
  } finally { rmSync(folder, { recursive: true }) }
})

test('FT-inspection-05: 충돌 상태와 잘못된 후보를 건너뛰고 정상 확정을 고른다', () => {
  const decided = [issue(1, 'wiki/a.md', 'status:decided', 'status:proposed', 'P0'), issue(2, 'wiki/b.md', 'status:decided', 'P1')]
  const result = pickNext({ decided, inProgress: [] })
  assert.equal(result.next.number, 2)
  assert.match(result.skipped[0].reason, /상태/)
})

test('FT-inspection-06: 정규 경로·앵커로 보호하고 wiki 밖 후보를 선택하지 않는다', () => {
  assert.deepEqual(readWikiPaths('# Wiki\nwiki/unit/../unit/a.md#설명\nwiki/./unit/a.md'), ['wiki/unit/a.md'])
  const decided = [issue(1, 'wiki/unit/a.md', 'status:decided', 'P0'), issue(2, 'wiki/../../outside.md', 'status:decided'), issue(3, 'wiki/b.md', 'status:decided')]
  const result = pickNext({ decided, inProgress: [issue(4, 'wiki/unit/../unit/a.md', 'status:in-progress', 'blocked')] })
  assert.equal(result.next.number, 3)
  assert.equal(result.skipped.length, 2)
  assert.throws(() => pickNext({ decided, inProgress: [issue(4, 'wiki/../../outside.md', 'status:in-progress', 'blocked')] }))
  assert.throws(() => pickNext({ decided, inProgress: [issue(4, '', 'status:in-progress', 'blocked')] }))
  for (const path of ['https://example.com/wiki/a.md', '/wiki/a.md', '../wiki/a.md']) {
    assert.throws(() => readWikiPaths(`# Wiki\n${path}`))
  }
})

test('FT-inspection-07: Rust 부정·필드는 허용하고 메서드·매크로는 구별한다', () => {
  for (const source of ['pub fn sample(value: bool) -> bool { !value }', 'pub fn sample(value: bool) -> bool { !(value) }', 'struct Item { value: i32 } pub fn sample(item: Item) -> i32 { item.value }']) {
    assert.equal(readRust(source).featureError, undefined)
  }
  for (const source of ['fn app() { sample!(); }', 'fn app() { value.sample(); }']) {
    assert.ok(readRust(source).featureError)
  }
})

test('FT-inspection-09: 새 감시 이슈는 지원하는 버그 종류로 생성한다', () => {
  assert.match(buildBody('wiki/unit/demo.md', [{ kind: '시그니처 불일치', message: '변경' }]), /# Type\s+버그\n/)
})
