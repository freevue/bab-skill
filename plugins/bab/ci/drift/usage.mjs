import { posix } from 'node:path'
import { toList } from '../../skills/audit/scripts/frontmatter.mjs'
import { scanSource } from './scan.mjs'
import { readRust } from './rust.mjs'

const candidates = (path) => {
  const normalized = posix.normalize(path)
  const base = normalized.replace(/\.(?:[cm]?[jt]sx?)$/, '')
  return new Set([normalized, base, ...['.js', '.jsx', '.ts', '.tsx', '.mjs', '.mts', '.cjs', '.cts']
    .flatMap((extension) => [`${base}${extension}`, `${base}/index${extension}`])])
}

const rustCandidates = (path, reference, name) => {
  const segments = reference.split('::').slice(0, -name.split('::').length)
  const normalized = posix.normalize(path)
  if (!normalized.startsWith('src/')) return new Set()
  let module = normalized.slice(4).replace(/\.rs$/, '').split('/')
  if (['lib', 'main', 'mod'].includes(module.at(-1))) module.pop()
  if (segments[0] === 'crate') {
    segments.shift()
    module = []
  } else if (segments[0] === 'self') segments.shift()
  while (segments[0] === 'super') {
    if (module.length === 0) return new Set()
    segments.shift()
    module.pop()
  }
  const resolved = [...module, ...segments]
  if (resolved.length === 0) return new Set(['src/lib.rs', 'src/main.rs'])
  const stem = posix.join('src', ...resolved)
  return new Set([`${stem}.rs`, `${stem}/mod.rs`])
}

/** 확인한 유닛 사용과 경로 미확정을 구분합니다. @see wiki/unit/inspection/readUnitUsage.md */
export function readUnitUsage(path, text, units, usedNames) {
  const used = new Set()
  const unverified = new Set()
  const rust = path.toLowerCase().endsWith('.rs')
  const { source, code } = scanSource(text)
  const imported = [...source.matchAll(/\bimport\s*(?:type\s+)?\{([^}]*)\}\s*from\s*(['"])([^'"\r\n]+)\2/g)]
    .filter((match) => code.slice(match.index, match.index + 6) === 'import')
  const references = rust ? [...readRust(text).references] : []
  for (const unit of units) {
    const name = unit.frontmatter.name
    if (!usedNames.has(name)) continue
    const paths = toList(unit.frontmatter.code).map((value) => posix.normalize(value))
    let resolved = false
    if (paths.includes(posix.normalize(path)) && (!rust || references.includes(name))) {
      used.add(unit.name)
      resolved = true
    }
    if (rust) {
      for (const reference of references.filter((value) => value === name || value.endsWith(`::${name}`))) {
        if (!reference.includes('::')) continue
        const targets = rustCandidates(path, reference, name)
        if (paths.some((value) => targets.has(value))) { used.add(unit.name); resolved = true }
      }
    } else {
      for (const match of imported) {
        const originals = match[1].split(',').map((piece) => piece.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0])
        if (!originals.includes(name) || !match[3].startsWith('.')) continue
        const targets = candidates(posix.join(posix.dirname(path), match[3]))
        if (paths.some((value) => targets.has(value))) { used.add(unit.name); resolved = true }
      }
    }
    if (!resolved) unverified.add(name)
  }
  // 같은 이름의 다른 유닛이 확인된 경우 그 이름 자체가 미확정인 것은 아닙니다.
  for (const unit of units.filter((entry) => used.has(entry.name))) unverified.delete(unit.frontmatter.name)
  return { used, unverified: [...unverified] }
}
