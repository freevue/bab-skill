import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { specBody } from './spec-baseline-fixture.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const script = join(root, 'plugins/bab/ci/recheck-prs.mjs')
export const sha = (character) => character.repeat(40)
export const pull = (number, body, head, state = 'open') => ({ number, body, head: { sha: sha(head) }, state, labels: [] })
const readLines = (path) => readFileSync(path, 'utf8').split('\n').filter(Boolean).map(JSON.parse)

export function mockGitHub(context, pulls) {
  const fixture = mkdtempSync(join(root, '.bab-test-'))
  context.after(() => rmSync(fixture, { recursive: true, force: true }))
  const eventPath = join(fixture, 'event.json')
  const apiPath = join(fixture, 'api.json')
  const writes = join(fixture, 'writes.jsonl')
  const calls = join(fixture, 'calls.jsonl')
  writeFileSync(join(fixture, 'gh'), '#!/usr/bin/env node\nimport(process.env.BAB_RECHECK_HELPER)\n', { mode: 0o755 })
  return (eventName, event, options = {}) => {
    const { state = 'OPEN', labels = [], body = specBody, createdAt = '2026-11-01T00:00:00Z',
      policy = null, comments = [], events = [], permissions = { writer: 'write' } } = options
    writeFileSync(eventPath, JSON.stringify(event))
    writeFileSync(apiPath, JSON.stringify({
      pulls, policy, comments, events, permissions,
      issue: { number: 7, state, labels: labels.map((name) => ({ name })), body, createdAt },
    }))
    writeFileSync(writes, '')
    writeFileSync(calls, '')
    const result = spawnSync(process.execPath, [script], {
      encoding: 'utf8', cwd: fixture,
      env: {
        ...process.env, PATH: [fixture, dirname(process.execPath)].join(delimiter),
        GITHUB_EVENT_NAME: eventName, GITHUB_EVENT_PATH: eventPath,
        GITHUB_REPOSITORY: 'owner/repo', GITHUB_STEP_SUMMARY: '',
        BAB_RECHECK_DATA: apiPath, BAB_RECHECK_WRITES: writes, BAB_RECHECK_CALLS: calls,
        BAB_RECHECK_HELPER: new URL('./pr-recheck-gh.mjs', import.meta.url).href,
      },
    })
    assert.equal(result.status, 0, result.stderr)
    return { writes: readLines(writes), calls: readLines(calls), stdout: result.stdout }
  }
}
