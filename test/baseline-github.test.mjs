import test from 'node:test'
import assert from 'node:assert/strict'
import { loadBaselinePolicy, readBaselineIssue } from '../plugins/bab/ci/baseline-github.mjs'
import { specBody, baselineComment, baselineData, baselinePolicy, beforeAdoption, labelEvent } from './helpers/spec-baseline-fixture.mjs'

const repository = 'example/project'
const commit = '1234567890abcdef1234567890abcdef12345678'
const response = (value) => ({ data: { repository: value } })
const policyBlob = (text = JSON.stringify(baselinePolicy)) => ({ __typename: 'Blob', isBinary: false, text })
const policyRequest = (options = {}, calls = []) => (args) => {
  calls.push(args)
  assert.equal(args[1], 'graphql')
  const objectQuery = args.some((argument) => argument.startsWith('expression='))
  if (!objectQuery) return options.branch ?? response({ defaultBranchRef: { target: { oid: commit } } })
  assert.ok(args.includes(`expression=${commit}:.bab/spec-baselines.json`))
  return options.object ?? response({ object: policyBlob() })
}

const comment = (body = baselineComment(), login = 'writer') => ({ body, user: { login } })
const issueRequest = (options = {}, calls = []) => (args) => {
  calls.push(args)
  const endpoint = args.find((argument) => argument.startsWith('repos/'))
  if (options.fail && endpoint?.includes(options.fail)) throw new Error('조회 실패')
  if (args[0] === 'issue') return options.issue ?? {
    number: 36, state: 'OPEN', labels: [{ name: 'status:decided' }], body: specBody, createdAt: beforeAdoption,
  }
  if (endpoint?.includes('/comments?')) {
    assert.ok(args.includes('--paginate') && args.includes('--slurp'))
    return options.comments ?? [[comment()]]
  }
  if (endpoint?.includes('/events?')) {
    assert.ok(args.includes('--paginate') && args.includes('--slurp'))
    return options.events ?? [[]]
  }
  if (endpoint?.includes('/collaborators/')) {
    const login = endpoint.split('/collaborators/')[1].split('/')[0]
    return options.permissions?.[login] ?? { permission: 'write' }
  }
  throw new Error(`예상하지 않은 조회: ${endpoint}`)
}

test('UT-loadBaselinePolicy-01 기본 브랜치의 고정 커밋에서 정책을 읽는다', () => {
  const calls = []
  assert.deepEqual(loadBaselinePolicy(repository, policyRequest({}, calls)), { ...baselinePolicy, sourceCommit: commit })
  assert.equal(calls.length, 2)
  assert.ok(calls.every((args) => args.includes('owner=example') && args.includes('name=project')))
})

test('UT-loadBaselinePolicy-02 확인한 저장소에서 파일 객체가 없을 때만 null이다', () => {
  assert.equal(loadBaselinePolicy(repository, policyRequest({ object: response({ object: null }) })), null)
  for (const object of [response(null), { errors: [{ message: '권한 없음' }] }, response({})]) {
    assert.throws(() => loadBaselinePolicy(repository, policyRequest({ object })))
  }
})

test('UT-loadBaselinePolicy-03 기본 브랜치·GraphQL·Blob 경계 오류를 거부한다', () => {
  for (const branch of [response(null), response({ defaultBranchRef: null }), response({ defaultBranchRef: { target: { oid: '잘못된 값' } } }),
    { ...response({ defaultBranchRef: { target: { oid: commit } } }), errors: [{ message: '일부 실패' }] }]) {
    assert.throws(() => loadBaselinePolicy(repository, policyRequest({ branch })))
  }
  for (const object of [{ __typename: 'Tree' }, { ...policyBlob(), isBinary: true }, { ...policyBlob(), text: null }]) {
    assert.throws(() => loadBaselinePolicy(repository, policyRequest({ object: response({ object }) })))
  }
  assert.throws(() => loadBaselinePolicy(repository, () => { throw new Error('조회 실패') }))
  assert.throws(() => loadBaselinePolicy('../project', () => assert.fail('잘못된 대상은 조회하지 않습니다')))
})

test('UT-loadBaselinePolicy-03 정책 JSON·버전·UTC 시각을 검사하고 원문을 노출하지 않는다', () => {
  for (const text of ['private-sentinel', 'null', JSON.stringify({ ...baselinePolicy, version: 2 }),
    JSON.stringify({ version: 1, requiredSince: '2026-02-30T00:00:00Z' }),
    JSON.stringify({ version: 1, requiredSince: '2026-12-03T09:00:00+09:00' })]) {
    assert.throws(() => loadBaselinePolicy(repository, policyRequest({ object: response({ object: policyBlob(text) }) })),
      (error) => !error.message.includes('private-sentinel'))
  }
})

test('UT-readBaselineIssue-01 여러 페이지에서 최신 허용 기록을 읽고 비작성자 기록은 제외한다', () => {
  const oldData = { ...baselineData, sections: baselineData.sections.map((section) => ({ ...section, sha256: '0'.repeat(64) })) }
  const calls = []
  const read = readBaselineIssue(repository, 36, baselinePolicy, issueRequest({
    comments: [[comment(baselineComment(oldData))], [comment(), comment('<!-- bab-spec-baseline 깨짐 -->', 'reader')]],
    events: [[labelEvent('status:proposed')], [labelEvent('status:decided')]],
    permissions: { writer: { permission: 'write' }, reader: { permission: 'read' } },
  }, calls))
  assert.equal(read.number, 36)
  assert.equal(read.baseline.status, 'match')
  assert.equal(calls.filter((args) => args.some((argument) => argument.includes('/collaborators/writer/'))).length, 1)
})

test('UT-readBaselineIssue-02 비작성자 기록만 있으면 새 확정의 missing을 숨기지 않는다', () => {
  const read = readBaselineIssue(repository, 36, baselinePolicy, issueRequest({
    comments: [[comment(baselineComment(), 'reader')]], permissions: { reader: { permission: 'triage' } },
    events: [[labelEvent('status:proposed')], [labelEvent('status:decided')]],
  }))
  assert.equal(read.baseline.status, 'missing')
  for (const permission of ['admin', 'maintain', 'write']) {
    assert.equal(readBaselineIssue(repository, 36, null, issueRequest({ permissions: { writer: { permission } } })).baseline.status, 'match')
  }
})

test('UT-readBaselineIssue-01 최신 허용 기록 오류를 이전 일치 기록으로 덮지 않는다', () => {
  const read = readBaselineIssue(repository, 36, null, issueRequest({
    comments: [[comment()], [comment('<!-- bab-spec-baseline private-sentinel -->')]],
  }))
  assert.equal(read.baseline.status, 'error')
  assert.ok(!read.baseline.message.includes('private-sentinel'))
})

test('UT-readBaselineIssue-03 원격·권한·페이지·레코드 오류를 거부한다', () => {
  for (const fail of ['/comments?', '/events?', '/collaborators/']) {
    assert.throws(() => readBaselineIssue(repository, 36, baselinePolicy, issueRequest({ fail })))
  }
  for (const options of [{ comments: [comment()] }, { comments: [[{}]] }, { events: [{}] }, { events: [[{}]] },
    { permissions: { writer: {} } }, { permissions: { writer: { permission: '알 수 없음' } } }, { issue: { number: 99 } }]) {
    assert.throws(() => readBaselineIssue(repository, 36, baselinePolicy, issueRequest(options)))
  }
  assert.throws(() => readBaselineIssue(repository, 0, null, () => assert.fail('잘못된 번호는 조회하지 않습니다')))
})

test('UT-readBaselineIssue-01 정책과 기록이 없으면 이력 조회 없이 legacy를 보고한다', () => {
  const calls = []
  const read = readBaselineIssue(repository, 36, null, issueRequest({ comments: [[]], fail: '/events?' }, calls))
  assert.equal(read.baseline.status, 'legacy')
  assert.ok(!calls.some((args) => args.some((argument) => argument.includes('/events?'))))
})
