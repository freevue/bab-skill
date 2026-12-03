import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mockGitHub, pull, sha } from './helpers/pr-recheck-fixture.mjs'

test('이슈 상태가 바뀌면 연결된 열린 PR의 같은 커밋에 실패와 복구를 다시 기록한다', (context) => {
  const refresh = mockGitHub(context, [
    pull(10, 'Closes #7', 'a'),
    pull(11, 'Closes #70\n<!-- Closes #7 -->', 'b'),
    pull(12, 'Refs #7', 'c'),
    pull(13, 'Fixes #7', 'd', 'closed'),
    pull(14, 'Resolves #7', 'e'),
  ])
  const issue = { number: 7, labels: [{ name: 'status:decided' }] }
  const expected = (gate) => [
    [sha('a'), gate, 'bab / issue gate'],
    [sha('c'), 'success', 'bab / issue gate'],
    [sha('e'), gate, 'bab / issue gate'],
  ]
  const label = { name: 'status:decided' }
  assert.deepEqual(refresh('issues', { action: 'unlabeled', issue, label }).writes, expected('failure'))
  assert.deepEqual(
    refresh('issues', { action: 'labeled', issue, label }, { labels: ['status:decided'] }).writes,
    expected('success')
  )
  assert.deepEqual(refresh('issues', { action: 'closed', issue }, { state: 'CLOSED' }).writes, expected('failure'))
  assert.deepEqual(
    refresh('issues', { action: 'reopened', issue }, { labels: ['status:in-progress'] }).writes,
    expected('success')
  )
  assert.deepEqual(refresh('issues', { action: 'labeled', issue, label: { name: 'P1' } }).writes, [])
})

test('PR 이벤트와 이슈 재검사는 같은 검사 이름을 쓰고 공유 커밋의 실패를 덮어쓰지 않는다', (context) => {
  const related = pull(10, 'Closes #7', 'a')
  const sibling = pull(11, 'Refs #7', 'a')
  const refresh = mockGitHub(context, [related, sibling])
  const expected = [[sha('a'), 'failure', 'bab / issue gate']]
  assert.deepEqual(refresh('pull_request_target', { action: 'edited', pull_request: sibling }).writes, expected)
  assert.deepEqual(refresh('issues', { action: 'closed', issue: { number: 7 } }).writes, expected)

  const closed = { ...related, state: 'closed' }
  const refreshAfterClose = mockGitHub(context, [closed, sibling])
  assert.deepEqual(refreshAfterClose('pull_request_target', { action: 'closed', pull_request: closed }).writes, [
    [sha('a'), 'success', 'bab / issue gate'],
  ])
})
