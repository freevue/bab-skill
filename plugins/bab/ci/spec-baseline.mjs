import { createHash } from 'node:crypto'
import { readSpecSections } from './spec-sections.mjs'

const sectionNames = ['Why', 'What', 'How', 'Wiki', 'Acceptance']
const markerPattern = /<!--\s*bab-spec-baseline\b/
const objectValue = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const digest = (content) => createHash('sha256').update(content, 'utf8').digest('hex')
const result = (status, message, changedSections = []) => ({ status, changedSections, message })

const readTime = (value) => {
  const parts = typeof value === 'string' && value.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,3}))?Z$/)
  if (!parts) throw new Error('기준선 관련 시각은 UTC ISO 형식이어야 합니다')
  const timestamp = Date.parse(value)
  const normalized = `${parts[1]}.${(parts[2] ?? '').padEnd(3, '0')}Z`
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== normalized) {
    throw new Error('기준선 관련 시각이 유효하지 않습니다')
  }
  return timestamp
}

const baselineRequired = (issue, policy) => {
  if (policy === null) return false
  if (!objectValue(policy) || policy.version !== 1) throw new Error('기준선 정책 version은 1이어야 합니다')
  const requiredSince = readTime(policy.requiredSince)
  let required = readTime(issue.createdAt) >= requiredSince
  if (!Array.isArray(issue.events)) throw new Error('이슈 상태 이력이 배열이 아닙니다')
  let previousStatus = null
  const events = issue.events.map((event) => {
    if (!objectValue(event) || typeof event.event !== 'string') throw new Error('이슈 상태 이력이 잘못됐습니다')
    return { event, timestamp: readTime(event.created_at) }
  }).sort((first, second) => first.timestamp - second.timestamp)
  for (const { event, timestamp } of events) {
    if (!['labeled', 'unlabeled'].includes(event.event)) continue
    if (typeof event.label?.name !== 'string') throw new Error('상태 라벨 이력이 잘못됐습니다')
    if (event.event !== 'labeled' || !event.label.name.startsWith('status:')) continue
    if (event.label.name === 'status:decided' && previousStatus !== 'status:in-progress' && timestamp >= requiredSince) {
      required = true
    }
    previousStatus = event.label.name
  }
  return required
}

const readRecord = (body) => {
  const records = [...body.matchAll(/<!--\s*bab-spec-baseline\s+([^\r\n]*?)\s*-->/g)]
  if (records.length !== 1 || [...body.matchAll(/<!--\s*bab-spec-baseline\b/g)].length !== 1) {
    throw new Error('기준선 표식은 한 줄 JSON 기록 하나여야 합니다')
  }
  let record
  try {
    record = JSON.parse(records[0][1])
  } catch {
    throw new Error('기준선 기록의 JSON을 읽을 수 없습니다')
  }
  if (!objectValue(record) || record.version !== 1 || !Array.isArray(record.sections) || record.sections.length !== 5) {
    throw new Error('기준선 기록의 버전 또는 섹션 배열이 잘못됐습니다')
  }
  const names = new Set()
  for (const section of record.sections) {
    if (!objectValue(section) || !sectionNames.includes(section.name) || names.has(section.name) ||
        typeof section.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(section.sha256)) {
      throw new Error('기준선 섹션의 이름 또는 내용 식별값이 잘못됐습니다')
    }
    names.add(section.name)
  }
  return record.sections
}

/** 확정 코멘트에 넣을 기준선을 만듭니다. @see wiki/unit/baseline/createSpecBaseline.md */
export function createSpecBaseline(body) {
  const sections = readSpecSections(body).map(({ name, content }) => ({ name, sha256: digest(content) }))
  return `확정한 스펙의 내용 기준선입니다.\n\n<!-- bab-spec-baseline ${JSON.stringify({ version: 1, sections })} -->`
}

/** 현재 본문과 최신 확정 기준선을 비교합니다. @see wiki/unit/baseline/inspectSpecBaseline.md */
export function inspectSpecBaseline(issue, policy) {
  try {
    if (!objectValue(issue) || !Array.isArray(issue.comments)) throw new Error('이슈와 기준선 코멘트가 잘못됐습니다')
    const required = baselineRequired(issue, policy)
    const current = readSpecSections(issue.body).map(({ name, content }) => ({ name, sha256: digest(content) }))
    const comments = issue.comments.filter((comment) => {
      if (!objectValue(comment) || typeof comment.body !== 'string') throw new Error('기준선 코멘트가 잘못됐습니다')
      return markerPattern.test(comment.body)
    })
    const latest = comments.at(-1)
    if (!latest) return required
      ? result('missing', '새 확정에 필요한 내용 기준선이 없습니다')
      : result('legacy', '기준선 미등록: 내용 비교 미검증입니다')
    const baseline = readRecord(latest.body)
    const changed = current.filter((section, index) =>
      baseline[index].name !== section.name || baseline.find(({ name }) => name === section.name).sha256 !== section.sha256)
      .map(({ name }) => name)
    return changed.length
      ? result('changed', `스펙 재확정이 필요합니다: ${changed.join(', ')}`, changed)
      : result('match', '확정한 스펙의 내용 기준선과 일치합니다')
  } catch (error) {
    return result('error', `기준선 검사 오류: ${error.message}`)
  }
}
