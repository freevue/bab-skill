import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mockGitHub, pull, sha } from './helpers/pr-recheck-fixture.mjs'
import { baselineComment, baselineData, baselinePolicy, specBody } from './helpers/spec-baseline-fixture.mjs'

const record = (body = baselineComment(), login = 'writer') => ({ body, user: { login } })
const edited = { action: 'edited', issue: { number: 7, body: '이벤트의 오래된 본문' } }
const status = (value) => [[sha('a'), value, 'bab / issue gate']]

test('FT-baseline-01~03 본문 수정과 재확정으로 같은 SHA의 검사 결과가 바뀐다', (context) => {
  const refresh = mockGitHub(context, [pull(10, 'Closes #7', 'a')])
  const initial = { labels: ['status:decided'], policy: baselinePolicy, comments: [record()] }
  assert.deepEqual(refresh('issues', edited, initial).writes, status('success'))
  const changed = { ...initial, body: specBody.replace('기대 동작', '이유') }
  const failed = refresh('issues', edited, changed)
  assert.deepEqual(failed.writes, status('failure'))
  assert.match(failed.stdout, /What/)
  const labeled = { action: 'labeled', issue: { number: 7 }, label: { name: 'status:proposed' } }
  assert.deepEqual(refresh('issues', labeled, { ...changed, labels: ['status:proposed'] }).writes, status('failure'))
  const renewed = baselineComment({ ...baselineData, sections: baselineData.sections.map((section) =>
    section.name === 'What' ? { ...section, sha256: baselineData.sections[0].sha256 } : section) })
  const comments = [record(), record('일반 진행 기록'), record(renewed)]
  const recovered = refresh('issues', { ...labeled, label: { name: 'status:decided' } }, { ...changed, comments })
  assert.deepEqual(recovered.writes, status('success'))
  assert.equal(recovered.calls.filter((args) => args[0] === 'issue').length, 1)
  assert.equal(recovered.calls.filter((args) => args.some((argument) => argument.includes('/permission'))).length, 1)
})

test('FT-baseline-11 Refs를 먼저 읽어도 공유 SHA의 기준선 실패를 덮어쓰지 않는다', (context) => {
  const refresh = mockGitHub(context, [pull(11, 'Refs #7', 'a'), pull(10, 'Closes #7', 'a'), pull(12, 'Refs #7', 'b')])
  const result = refresh('issues', edited, {
    labels: ['status:decided'], policy: baselinePolicy, comments: [record()], body: specBody.replace('결과 확인', '조건 변경'),
  })
  assert.deepEqual(result.writes, [...status('failure'), [sha('b'), 'success', 'bab / issue gate']])
  assert.equal(result.calls.filter((args) => args[0] === 'issue').length, 2)
})

test('FT-baseline-07 최신 허용 기록 오류는 실패하며 비작성자 기록으로 복구하지 않는다', (context) => {
  const refresh = mockGitHub(context, [pull(10, 'Closes #7', 'a')])
  const options = { labels: ['status:decided'], permissions: { writer: 'write', reader: 'read' }, comments: [record(), record('<!-- bab-spec-baseline 잘못된 기록 -->')] }
  assert.deepEqual(refresh('issues', edited, options).writes, status('failure'))
  assert.deepEqual(refresh('issues', edited, { ...options, comments: [...options.comments, record(baselineComment(), 'reader')] }).writes, status('failure'))
})

test('FT-baseline-08 구형 기준선 미등록을 통과 기록과 별도로 표시한다', (context) => {
  const refresh = mockGitHub(context, [pull(10, 'Closes #7', 'a')])
  const result = refresh('issues', edited, { labels: ['status:decided'] })
  assert.deepEqual(result.writes, status('success'))
  assert.match(result.stdout, /기준선 미등록/)
  assert.match(result.stdout, /내용 비교 미검증/)
})

test('FT-baseline-11 Refs만 있으면 기준선 정책과 기록을 조회하지 않는다', (context) => {
  const refresh = mockGitHub(context, [pull(10, 'Refs #7', 'a')])
  const result = refresh('issues', edited, { policy: { version: 999 }, state: 'CLOSED' })
  assert.deepEqual(result.writes, status('success'))
  assert.equal(result.calls.some((args) => args.includes('graphql')), false)
  assert.equal(result.calls.some((args) => args.some((argument) => /\/(comments|events|permission)/.test(argument))), false)
})
