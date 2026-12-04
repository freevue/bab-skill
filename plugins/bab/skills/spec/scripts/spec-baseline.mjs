#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { createSpecBaseline } from '../../../ci/spec-baseline.mjs'
import { loadBaselinePolicy, readBaselineIssue } from '../../../ci/baseline-github.mjs'

const run = () => {
  const [command, target, issueText, ...extra] = process.argv.slice(2)
  if (command === 'create' && target && issueText === undefined) {
    process.stdout.write(`${createSpecBaseline(readFileSync(target, 'utf8'))}\n`)
    return 0
  }
  if (command !== 'check' || !target || !/^[1-9]\d*$/.test(issueText ?? '') || extra.length) {
    throw new Error('사용법: spec-baseline.mjs create <본문 파일> 또는 check <OWNER/REPO> <이슈 번호>')
  }
  const policy = loadBaselinePolicy(target)
  const issue = readBaselineIssue(target, Number(issueText), policy)
  process.stdout.write(`${JSON.stringify(issue.baseline)}\n`)
  return { match: 0, changed: 1, missing: 1, error: 2, legacy: 3 }[issue.baseline.status]
}

try {
  process.exitCode = run()
} catch (error) {
  process.stderr.write(`기준선 명령 오류: ${error.message}\n`)
  process.exitCode = 2
}
