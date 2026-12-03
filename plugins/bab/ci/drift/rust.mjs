import { tokenizeRust, rustTokens } from './rust-scan.mjs'
import { rustParts } from './rust-parts.mjs'
import { rustItems } from './rust-items.mjs'

/** 지원하는 최상위 Rust 선언과 호출 관계를 읽습니다. @see wiki/unit/drift/readRust.md */
export function readRust(text) {
  const { tokens, error } = tokenizeRust(text)
  const result = { functions: new Map(), types: new Map(), usedNames: new Set(), references: new Set(), error, featureError: undefined }
  if (error) return result
  const aliases = new Map()
  const bodies = []
  try {
    let cursor = 0
    while (cursor < tokens.length) {
      if (tokens[cursor].value === ';') { cursor += 1; continue }
      cursor = rustParts.attributes(tokens, cursor)
      const start = rustTokens.visibility(tokens, cursor)
      const isPublic = start !== cursor
      let keyword = start
      while (['const', 'async', 'unsafe', 'extern'].includes(tokens[keyword]?.value)) {
        if (['const'].includes(tokens[keyword].value) && tokens[keyword + 1]?.value !== 'fn' && tokens[keyword + 1]?.value !== 'unsafe') break
        keyword += 1
        if (/^"/.test(tokens[keyword]?.value ?? '')) keyword += 1
      }
      const value = tokens[keyword]?.value
      if (value === 'mod' && tokens[keyword + 2]?.value === ';') { cursor = keyword + 3; continue }
      if (value === 'impl') {
        const parsed = rustItems.implementation(tokens, keyword)
        for (const record of parsed.records) {
          if (result.functions.has(record.name)) throw new Error(`중복 선언: ${record.name}`)
          result.functions.set(record.name, record)
          bodies.push(record)
        }
        cursor = parsed.last + 1
        continue
      }
      if (value === 'fn' || value === 'struct') {
        const record = value === 'fn' ? rustParts.function(tokens, start, keyword) : rustParts.struct(tokens, keyword)
        const records = value === 'fn' ? result.functions : result.types
        if (records.has(record.name)) throw new Error(`중복 선언: ${record.name}`)
        records.set(record.name, { ...record, public: isPublic })
        if (record.body) bodies.push(record)
        cursor = record.last + 1
        continue
      }
      if (['use', 'const', 'static'].includes(tokens[start]?.value)) {
        const finish = tokens[start].value === 'use'
          ? tokens.findIndex((token, index) => index > start && token.value === ';') : rustParts.boundary(tokens, start + 1)
        if (tokens[finish]?.value !== ';') throw new Error('지원 밖 항목 초기화')
        if (tokens[start].value === 'use') {
          try {
            for (const [local, address] of rustItems.imports(tokens.slice(start + 1, finish))) aliases.set(local, address)
          } catch (cause) { result.featureError = cause.message }
        }
        cursor = finish + 1
        continue
      }
      throw new Error(`지원 밖 최상위 항목: ${tokens[start]?.value ?? '(없음)'}`)
    }
    for (const record of bodies) {
      const params = record.params.map((parameter) => ({ ...parameter, type: parameter.type.replace(/\bSelf\b/g, record.owner ?? 'Self') }))
      const knownTypes = new Set([...result.types.keys(), ...aliases.keys()].filter((name) => !record.genericNames.includes(name)))
      const uses = rustParts.uses(record.body, params, knownTypes)
      if (uses.error) result.featureError = uses.error
      for (const reference of uses.references) {
        const [first, ...rest] = reference.split('::')
        const resolved = [aliases.get(first) ?? first, ...rest].join('::')
        result.references.add(resolved)
        result.usedNames.add(resolved.split('::').at(-1))
        if (resolved.includes('::')) result.usedNames.add(resolved.split('::').slice(-2).join('::'))
      }
    }
  } catch (cause) { result.error = cause.message }
  return result
}
