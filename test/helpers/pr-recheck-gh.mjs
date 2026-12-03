#!/usr/bin/env node
import assert from 'node:assert/strict'
import { appendFileSync, readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const data = JSON.parse(readFileSync(process.env.BAB_RECHECK_DATA, 'utf8'))
appendFileSync(process.env.BAB_RECHECK_CALLS, `${JSON.stringify(args)}\n`)
const send = (value) => process.stdout.write(JSON.stringify(value))
const endpoint = args.find((argument) => argument.startsWith('repos/'))
const sourceCommit = 'f'.repeat(40)

if (args[0] === 'api' && args[1] === 'graphql') {
  assert.ok(args.includes('owner=owner'))
  assert.ok(args.includes('name=repo'))
  const query = args.find((argument) => argument.startsWith('query='))
  if (query.includes('defaultBranchRef')) {
    send({ data: { repository: { defaultBranchRef: { target: { oid: sourceCommit } } } } })
  } else {
    assert.ok(args.includes(`expression=${sourceCommit}:.bab/spec-baselines.json`))
    const object = data.policy === null ? null : { __typename: 'Blob', text: JSON.stringify(data.policy), isBinary: false }
    send({ data: { repository: { object } } })
  }
} else if (args.includes('--paginate')) {
  assert.deepEqual(args, ['api', '--paginate', '--slurp', endpoint])
  const pages = {
    'repos/owner/repo/pulls?state=open&per_page=100': data.pulls,
    'repos/owner/repo/issues/7/comments?per_page=100': data.comments,
    'repos/owner/repo/issues/7/events?per_page=100': data.events,
  }
  assert.ok(Object.hasOwn(pages, endpoint), `조회하지 않을 경로: ${endpoint}`)
  send([pages[endpoint].slice(0, 2), pages[endpoint].slice(2)])
} else if (args[0] === 'issue') {
  assert.deepEqual(args.slice(0, 3), ['issue', 'view', '7'])
  assert.ok(['-R', '--repo'].includes(args[3]))
  assert.equal(args[4], 'owner/repo')
  assert.equal(args[5], '--json')
  assert.ok(['number,state,labels', 'number,state,labels,body,createdAt'].includes(args[6]))
  assert.equal(args.length, 7)
  send(Object.fromEntries(args[6].split(',').map((field) => [field, data.issue[field]])))
} else if (endpoint?.includes('/collaborators/')) {
  assert.deepEqual(args, ['api', endpoint])
  const login = endpoint.match(/^repos\/owner\/repo\/collaborators\/([^/]+)\/permission$/)?.[1]
  assert.ok(Object.hasOwn(data.permissions, login))
  send({ permission: data.permissions[login] })
} else {
  assert.deepEqual(args.slice(0, 3), ['api', '--method', 'POST'])
  assert.match(endpoint, /^repos\/owner\/repo\/statuses\/[a-f0-9]{40}$/)
  const state = args.find((argument) => argument.startsWith('state=')).slice(6)
  assert.ok(['success', 'failure'].includes(state))
  const context = args.find((argument) => argument.startsWith('context=')).slice(8)
  appendFileSync(process.env.BAB_RECHECK_WRITES, `${JSON.stringify([endpoint.split('/').at(-1), state, context])}\n`)
}
