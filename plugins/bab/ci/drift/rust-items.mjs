import { rustTokens } from './rust-scan.mjs'
import { rustParts } from './rust-parts.mjs'

const imports = (tokens, prefix = []) => rustTokens.split(tokens).flatMap((piece) => {
  const open = piece.findIndex((token) => token.value === '{')
  if (open >= 0) {
    const close = rustTokens.end(piece, open)
    if (close !== piece.length - 1) throw new Error('지원 밖 use 그룹')
    const path = piece.slice(0, open).map((token) => token.value).filter((value) => value !== '::')
    return imports(piece.slice(open + 1, close), [...prefix, ...path])
  }
  const values = piece.map((token) => token.value)
  if (values.includes('*')) throw new Error('glob use는 지원 밖입니다')
  const alias = values.indexOf('as')
  const address = [...prefix, ...values.slice(0, alias < 0 ? values.length : alias).filter((value) => value !== '::')]
  if (address.at(-1) === 'self') address.pop()
  const local = alias < 0 ? address.at(-1) : values[alias + 1]
  if (!local || address.length === 0) throw new Error('use 경로 없음')
  return [[local, address.join('::')]]
})

const implementation = (tokens, start) => {
  const owner = tokens[start + 1]?.value
  if (!rustTokens.name(owner) || tokens[start + 2]?.value !== '{') throw new Error('제네릭·trait impl은 지원 밖입니다')
  const last = rustTokens.end(tokens, start + 2, false)
  const records = []
  let cursor = start + 3
  while (cursor < last) {
    cursor = rustParts.attributes(tokens, cursor)
    const visible = rustTokens.visibility(tokens, cursor)
    let keyword = visible
    while (['const', 'async', 'unsafe'].includes(tokens[keyword]?.value)) keyword += 1
    if (tokens[keyword]?.value !== 'fn') throw new Error('지원 밖 impl 항목')
    const record = rustParts.function(tokens, visible, keyword, true)
    records.push({ ...record, name: `${owner}::${record.name}`, owner, public: visible !== cursor })
    cursor = record.last + 1
  }
  return { records, last }
}

export const rustItems = { imports, implementation }
