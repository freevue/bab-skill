import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readSpecSections } from '../plugins/bab/ci/spec-sections.mjs'
import { createSpecBaseline, inspectSpecBaseline } from '../plugins/bab/ci/spec-baseline.mjs'
import {
  afterAdoption, baselineComment, baselineData, baselineIssue, baselinePolicy,
  beforeAdoption, labelEvent, specBody, specSections,
} from './helpers/spec-baseline-fixture.mjs'

test('UT-readSpecSections-01 영어·한글 제목과 줄바꿈만 다르면 같은 섹션이다', () => {
  assert.deepEqual(readSpecSections(specBody), specSections)
  const korean = { Type: '종류', Why: '왜', What: '무엇을', How: '어떻게', Priority: '중요도', Wiki: '관련 wiki', Acceptance: '검증 기준' }
  const translated = specBody.replace(/^# (\w+)$/gm, (heading, name) => `### ${korean[name]}`)
  assert.deepEqual(readSpecSections(`\r\n${translated.replaceAll('\n', '\r\n')}\r\n`), specSections)
  assert.deepEqual(readSpecSections(specBody.replaceAll('\n', '\r')), specSections)
})

test('UT-readSpecSections-02 코드 울타리·하위 제목·실제 빈 줄과 내부 공백을 보존한다', () => {
  for (const fence of ['```markdown', '~~~markdown']) {
    const content = ['이유', fence, '# What', '  내부 공백  ', fence.slice(0, 3), '## 부가 설명', ''].join('\n')
    const actual = readSpecSections(specBody.replace('이유', `\n${content}`))
    assert.deepEqual(actual[0], { name: 'Why', content: `\n${content}` })
    assert.equal(actual.length, 5)
  }
})

test('UT-readSpecSections-03 누락·중복·빈 내용·문자열 아닌 입력은 오류다', () => {
  const invalid = [null, {}, specBody.replace('# Why\n이유\n', ''), `${specBody}\n# Why\n다른 이유`, specBody.replace('이유', '  ')]
  for (const body of invalid) assert.throws(() => readSpecSections(body))
})

test('UT-createSpecBaseline-01 안내와 한 줄 주석에 고정 SHA-256 기준선을 출력한다', () => {
  const comment = createSpecBaseline(specBody)
  const marker = comment.match(/<!--\s*bab-spec-baseline\s+(\{[^\r\n]+\})\s*-->/)
  assert.ok(marker)
  assert.deepEqual(JSON.parse(marker[1]), baselineData)
  assert.ok(comment.replace(marker[0], '').trim())
})

test('UT-createSpecBaseline-02 유효하지 않은 본문으로 기록을 만들지 않는다', () => {
  assert.throws(() => createSpecBaseline('# Why\n이유'))
})

test('UT-inspectSpecBaseline-01 최신 기록·일반 코멘트·비교 밖 변경을 구분한다', () => {
  const comments = [{ body: '<!-- bab-spec-baseline 잘못된 과거 기록 -->' }, { body: baselineComment() }, { body: '진행 보고' }]
  const issue = baselineIssue({ comments, body: specBody.replace('P1', 'P2').replace('개선', '정책') })
  const result = inspectSpecBaseline(issue, null)
  assert.equal(result.status, 'match')
  assert.deepEqual(result.changedSections, [])
  assert.equal(inspectSpecBaseline(issue, baselinePolicy).status, 'match')
})

test('UT-inspectSpecBaseline-02 조건·링크·내부 공백·코드·섹션 순서 변경을 숨기지 않는다', () => {
  const variants = [
    [specBody.replace('기대 동작', '바뀐 동작'), 'What'],
    [specBody.replace('결과 확인', '결과 두 개 확인'), 'Acceptance'],
    [specBody.replace('example.md', 'changed.md'), 'Wiki'],
    [specBody.replace('이유', '이유 '), 'Why'],
    [specBody.replace('이유', '이유\n```js\nreturn false\n```'), 'Why'],
  ]
  for (const [body, changed] of variants) {
    const result = inspectSpecBaseline(baselineIssue({ body }), null)
    assert.equal(result.status, 'changed')
    assert.deepEqual(result.changedSections, [changed])
    assert.equal(JSON.stringify(result).includes('바뀐 동작'), false)
  }
  const reordered = specBody.replace('# Why\n이유\n# What\n기대 동작', '# What\n기대 동작\n# Why\n이유')
  const result = inspectSpecBaseline(baselineIssue({ body: reordered }), null)
  assert.equal(result.status, 'changed')
  assert.ok(result.changedSections.length > 0)
})

test('UT-inspectSpecBaseline-03 정책 없음·도입 전 기록 없음은 legacy다', () => {
  const issue = baselineIssue({ comments: [] })
  assert.equal(inspectSpecBaseline(issue, null).status, 'legacy')
  assert.equal(inspectSpecBaseline(issue, baselinePolicy).status, 'legacy')
})

test('UT-inspectSpecBaseline-04 도입 경계 이후 생성·새 확정의 기록 누락은 missing이다', () => {
  for (const createdAt of [baselinePolicy.requiredSince, afterAdoption]) {
    assert.equal(inspectSpecBaseline(baselineIssue({ createdAt, comments: [] }), baselinePolicy).status, 'missing')
  }
  const events = [labelEvent('status:proposed', 'labeled', beforeAdoption), labelEvent('status:proposed', 'unlabeled'), labelEvent('status:decided')]
  assert.equal(inspectSpecBaseline(baselineIssue({ comments: [], events }), baselinePolicy).status, 'missing')
})

test('FT-baseline-12 in-progress에서 decided로 재개한 구형 이슈는 새 확정이 아니다', () => {
  const events = [labelEvent('status:in-progress', 'labeled', beforeAdoption), labelEvent('status:in-progress', 'unlabeled'), labelEvent('status:decided')]
  assert.equal(inspectSpecBaseline(baselineIssue({ comments: [], events }), baselinePolicy).status, 'legacy')
})

test('UT-inspectSpecBaseline-05 최신 기록의 형식 오류를 과거 성공으로 덮지 않는다', () => {
  const invalid = [
    '<!-- bab-spec-baseline 잘못된 JSON -->',
    baselineComment({ ...baselineData, version: 2 }),
    baselineComment({ ...baselineData, sections: baselineData.sections.slice(1) }),
    baselineComment({ ...baselineData, sections: baselineData.sections.map((section) => ({ ...section, name: 'Why' })) }),
    baselineComment({ ...baselineData, sections: baselineData.sections.map((section) => ({ ...section, sha256: '잘못된 해시' })) }),
  ]
  for (const body of invalid) {
    const issue = baselineIssue({ comments: [{ body: baselineComment() }, { body }] })
    assert.equal(inspectSpecBaseline(issue, null).status, 'error')
  }
  const privateBody = '<!-- bab-spec-baseline {"비공개_검사용_표식":잘못된JSON} -->'
  const result = inspectSpecBaseline(baselineIssue({ comments: [{ body: privateBody }] }), null)
  assert.equal(result.status, 'error')
  assert.equal(result.message.includes('비공개_검사용_표식'), false)
})

test('UT-inspectSpecBaseline-05 정책·시각·이력·본문 오류를 legacy로 처리하지 않는다', () => {
  for (const policy of [{ version: 2, requiredSince: afterAdoption }, { version: 1, requiredSince: '시각 오류' }]) {
    assert.equal(inspectSpecBaseline(baselineIssue(), policy).status, 'error')
  }
  for (const overrides of [{ body: '# Why\n이유' }, { createdAt: '시각 오류' }, { events: [{ event: 'labeled', created_at: '시각 오류', label: { name: 'status:decided' } }] }]) {
    assert.equal(inspectSpecBaseline(baselineIssue(overrides), baselinePolicy).status, 'error')
  }
})

test('UT-inspectSpecBaseline-05 기록 없는 구형 이슈의 본문 오류도 숨기지 않는다', () => {
  const bodies = ['# Why\nprivate-sentinel', specBody.replace('이유', '  '), `${specBody}\n# Why\nprivate-sentinel`]
  for (const policy of [null, baselinePolicy]) {
    for (const body of bodies) {
      const result = inspectSpecBaseline(baselineIssue({ body, comments: [] }), policy)
      assert.equal(result.status, 'error')
      assert.ok(!result.message.includes('private-sentinel'))
    }
  }
})
