import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatSummary, guardPullRequest } from '../plugins/bab/ci/pr-guard.mjs'

const issue = (status) => ({
  number: 7, state: 'OPEN', labels: [{ name: 'status:decided' }],
  baseline: { status, changedSections: status === 'changed' ? ['What'] : [], message: `기준선 ${status}` },
})
const pull = (body, names = []) => ({ body, labels: names.map((name) => ({ name })) })

test('FT-baseline-02: 확정 라벨을 유지해도 기준선이 바뀐 Closes는 실패한다', () => {
  const violations = guardPullRequest(pull('Closes #7'), () => issue('changed'))
  assert.equal(violations.length, 1)
  assert.match(violations[0].message, /What|changed/)
})

test('FT-baseline-07·09: 기준선 오류·필수 기록 누락은 통과하지 않는다', () => {
  for (const status of ['missing', 'error']) {
    assert.equal(guardPullRequest(pull('Closes #7'), () => issue(status)).length, 1)
  }
})

test('FT-baseline-01·08: 일치와 구형 호환을 허용하되 미등록은 요약에 드러낸다', () => {
  for (const status of ['match', 'legacy']) {
    assert.deepEqual(guardPullRequest(pull('Closes #7'), () => issue(status)), [])
  }
  assert.match(formatSummary([], [issue('legacy')]), /#7.*기준선.*미검증/)
})

test('FT-baseline-11: Refs는 내용 일치를 요구하지 않고 no-spec도 Closes를 우회하지 않는다', () => {
  assert.deepEqual(guardPullRequest(pull('Refs #7'), () => issue('changed')), [])
  assert.equal(guardPullRequest(pull('Closes #7', ['no-spec']), () => issue('changed')).length, 1)
  assert.equal(guardPullRequest(pull('Closes #7\nRefs #7'), () => issue('changed')).length, 1)
})
