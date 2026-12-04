import { execFileSync } from 'node:child_process'
import { inspectSpecBaseline } from './spec-baseline.mjs'

const objectValue = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const requestGitHub = (args) => JSON.parse(execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }))
const checkRepository = (repository) => {
  if (typeof repository !== 'string' || !/^[a-z0-9][a-z0-9_.-]*\/[a-z0-9][a-z0-9_.-]*$/i.test(repository)) {
    throw new Error('저장소는 OWNER/REPO 형식이어야 합니다')
  }
  return repository.split('/')
}

const graphRepository = (response) => {
  if (!objectValue(response) || (response.errors !== undefined &&
      (!Array.isArray(response.errors) || response.errors.length)) || !objectValue(response.data?.repository)) {
    throw new Error('기준선 정책의 GitHub 조회에 실패했습니다')
  }
  return response.data.repository
}

const pagesFrom = (response) => {
  if (!Array.isArray(response) || response.some((page) => !Array.isArray(page))) {
    throw new Error('GitHub 응답의 페이지 형식이 잘못됐습니다')
  }
  return response.flat()
}

/** 고정 기본 브랜치에서 도입 정책을 읽습니다. @see wiki/unit/baseline/loadBaselinePolicy.md */
export function loadBaselinePolicy(repository, request = requestGitHub) {
  const [owner, name] = checkRepository(repository)
  const variables = ['-F', `owner=${owner}`, '-F', `name=${name}`]
  const branchQuery = 'query($owner:String!,$name:String!){repository(owner:$owner,name:$name){defaultBranchRef{target{oid}}}}'
  const branch = graphRepository(request(['api', 'graphql', '-f', `query=${branchQuery}`, ...variables]))
  const sourceCommit = branch.defaultBranchRef?.target?.oid
  if (typeof sourceCommit !== 'string' || !/^[a-f0-9]{40}$/.test(sourceCommit)) {
    throw new Error('기본 브랜치의 커밋을 확인할 수 없습니다')
  }
  const blobQuery = 'query($owner:String!,$name:String!,$expression:String!){repository(owner:$owner,name:$name){object(expression:$expression){__typename ... on Blob{text isBinary}}}}'
  const source = graphRepository(request(['api', 'graphql', '-f', `query=${blobQuery}`, ...variables,
    '-F', `expression=${sourceCommit}:.bab/spec-baselines.json`]))
  if (source.object === null) return null
  if (!objectValue(source.object) || source.object.__typename !== 'Blob' || source.object.isBinary !== false ||
      typeof source.object.text !== 'string') throw new Error('기준선 정책은 텍스트 Blob이어야 합니다')
  let policy
  try {
    policy = JSON.parse(source.object.text)
  } catch {
    throw new Error('기준선 정책의 JSON을 읽을 수 없습니다')
  }
  if (!objectValue(policy) || policy.version !== 1) throw new Error('기준선 정책 version은 1이어야 합니다')
  const parts = typeof policy.requiredSince === 'string' &&
    policy.requiredSince.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/)
  const timestamp = Date.parse(policy.requiredSince)
  if (!parts || !Number.isFinite(timestamp) ||
      new Date(timestamp).toISOString() !== `${parts[1]}.${(parts[2] ?? '').padEnd(3, '0')}Z`) {
    throw new Error('기준선 정책의 requiredSince는 유효한 UTC ISO 시각이어야 합니다')
  }
  return { version: policy.version, requiredSince: policy.requiredSince, sourceCommit }
}

/** 이슈와 허용된 기준선 기록을 읽습니다. @see wiki/unit/baseline/readBaselineIssue.md */
export function readBaselineIssue(repository, issueNumber, policy, request = requestGitHub) {
  checkRepository(repository)
  if (!Number.isSafeInteger(issueNumber) || issueNumber < 1) throw new Error('이슈 번호는 양의 안전한 정수여야 합니다')
  const issue = request(['issue', 'view', String(issueNumber), '--repo', repository,
    '--json', 'number,state,labels,body,createdAt'])
  if (!objectValue(issue) || issue.number !== issueNumber || !['OPEN', 'CLOSED'].includes(issue.state) ||
      !Array.isArray(issue.labels) || issue.labels.some((label) => typeof label?.name !== 'string') ||
      typeof issue.body !== 'string' || typeof issue.createdAt !== 'string') throw new Error('이슈 조회 결과가 잘못됐습니다')
  const path = `repos/${repository}/issues/${issueNumber}`
  const comments = pagesFrom(request(['api', '--paginate', '--slurp', `${path}/comments?per_page=100`]))
  const permissions = new Map()
  const trusted = comments.filter((comment) => {
    if (!objectValue(comment) || typeof comment.body !== 'string' || typeof comment.user?.login !== 'string') {
      throw new Error('이슈 코멘트 조회 결과가 잘못됐습니다')
    }
    if (!/<!--\s*bab-spec-baseline\b/.test(comment.body)) return false
    const login = comment.user.login
    if (!permissions.has(login)) {
      const permission = request(['api', `repos/${repository}/collaborators/${encodeURIComponent(login)}/permission`])
      if (!objectValue(permission) || !['admin', 'maintain', 'write', 'triage', 'read', 'none'].includes(permission.permission)) {
        throw new Error('기록 작성자의 권한을 확인할 수 없습니다')
      }
      permissions.set(login, ['admin', 'maintain', 'write'].includes(permission.permission))
    }
    return permissions.get(login)
  })
  const events = policy === null ? [] : pagesFrom(request(['api', '--paginate', '--slurp', `${path}/events?per_page=100`]))
  if (events.some((event) => !objectValue(event) || typeof event.event !== 'string' || typeof event.created_at !== 'string' ||
      (['labeled', 'unlabeled'].includes(event.event) && typeof event.label?.name !== 'string'))) {
    throw new Error('이슈 상태 이력 조회 결과가 잘못됐습니다')
  }
  return { ...issue, baseline: inspectSpecBaseline({ ...issue, comments: trusted, events }, policy) }
}
