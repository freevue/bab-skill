import { rustTokens } from './rust-scan.mjs'

const { text, split, end, visibility } = rustTokens
const typeText = (tokens) => text(tokens)

const attributes = (tokens, start) => {
  let cursor = start
  while (tokens[cursor]?.value === '#') {
    if (tokens[cursor + 1]?.value !== '[' || !['doc', 'derive', 'repr'].includes(tokens[cursor + 2]?.value)) throw new Error('지원 밖 속성')
    cursor = end(tokens, cursor + 1, false) + 1
  }
  return cursor
}

const entries = (tokens, receivers = false) => split(tokens).map((piece) => {
  const values = piece.map((token) => token.value).join('')
  if (receivers && ['self', '&self', '&mutself'].includes(values)) {
    return { name: 'self', type: values === 'self' ? 'Self' : values === '&self' ? '&Self' : '&mut Self' }
  }
  const start = visibility(piece, attributes(piece, 0))
  const cursor = piece[start]?.value === 'mut' ? start + 1 : start
  if (!rustTokens.name(piece[cursor]?.value) || piece[cursor + 1]?.value !== ':' || piece.length <= cursor + 2) throw new Error('지원 밖 필드·매개변수 패턴')
  return { name: piece[cursor].value, type: typeText(piece.slice(cursor + 2)) }
})

const boundary = (tokens, start) => {
  for (let cursor = start; cursor < tokens.length; cursor += 1) {
    const value = tokens[cursor].value
    if (['{', ';'].includes(value)) return cursor
    if (['(', '[', '<'].includes(value)) cursor = end(tokens, cursor)
  }
  return tokens.length
}

export const rustParts = {
  attributes,
  boundary,
  function(tokens, start, keyword, receivers = false) {
    const name = tokens[keyword + 1]?.value
    if (!rustTokens.name(name)) throw new Error('함수 이름 없음')
    let open = keyword + 2
    let genericNames = []
    if (tokens[open]?.value === '<') {
      const close = end(tokens, open)
      genericNames = split(tokens.slice(open + 1, close)).map((piece) => piece[0]?.value)
      open = close + 1
    }
    if (tokens[open]?.value !== '(') throw new Error('함수 매개변수 구분자 없음')
    const close = end(tokens, open)
    const finish = boundary(tokens, close + 1)
    const where = tokens.findIndex((token, index) => index > close && index < finish && token.value === 'where')
    const output = tokens.slice(close + 1, where < 0 ? finish : where)
    if (output.length && output[0].value !== '->') throw new Error('지원 밖 반환형')
    const params = entries(tokens.slice(open + 1, close), receivers)
    const returnType = output.length ? typeText(output.slice(1)) : '()'
    if (!returnType) throw new Error('반환형 없음')
    const last = tokens[finish]?.value === '{' ? end(tokens, finish, false) : finish
    return { name, signature: text(tokens.slice(start, finish)), params, returnType, genericNames, last,
      body: tokens[finish]?.value === '{' ? tokens.slice(finish + 1, last) : [] }
  },
  struct(tokens, start) {
    const name = tokens[start + 1]?.value
    if (!rustTokens.name(name)) throw new Error('구조체 이름 없음')
    let cursor = start + 2
    if (tokens[cursor]?.value === '<') cursor = end(tokens, cursor) + 1
    if (tokens[cursor]?.value === '(') throw new Error('튜플 구조체는 지원 밖입니다')
    const open = boundary(tokens, cursor)
    if (!tokens[open]) throw new Error('구조체 끝 없음')
    const last = tokens[open].value === '{' ? end(tokens, open) : open
    const fields = tokens[open].value === '{' ? entries(tokens.slice(open + 1, last)) : []
    return { name, signature: text(tokens.slice(start, last + (tokens[last].value === ';' ? 0 : 1))), fields, last }
  },
  uses(tokens, params, knownTypes = new Set()) {
    const names = new Set()
    const references = new Set()
    const bindings = new Set(params.map(({ name }) => name))
    const receiverTypes = new Map(params.map(({ name, type }) => [name, type.replace(/^&(?:'\w+)?\s*(?:mut\s+)?/, '').trim()]))
    const lastPipe = tokens.findLastIndex((token) => token.value === '|')
    let error
    for (let index = 0; index < tokens.length; index += 1) {
      const value = tokens[index].value
      // shortcut: 범위 해석기를 도입하기 전에는 비어 있지 않은 pipe 구간을 미검증으로 보존합니다.
      const closure = value === '|' && index < lastPipe && tokens[index - 1]?.value !== '|' && tokens[index + 1]?.value !== '|'
      if (closure || ['match', 'fn'].includes(value)) error = 'closure·match·중첩 함수의 바인딩 범위는 지원 밖입니다'
      const macro = value === '!' && rustTokens.name(tokens[index - 1]?.value) &&
        !['return', 'if', 'while', 'else', 'match'].includes(tokens[index - 1]?.value) && ['(', '[', '{'].includes(tokens[index + 1]?.value)
      const method = value === '.' && rustTokens.name(tokens[index + 1]?.value) && ['(', '::'].includes(tokens[index + 2]?.value)
      if (macro) error = '매크로 호출 관계는 지원 밖입니다'
      if (method) {
        const type = receiverTypes.get(tokens[index - 1]?.value)
        if (type && /^(?:[\w]+::)*[\w]+$/.test(type) &&
          (knownTypes.has(type.split('::')[0]) || /^(?:crate|self|super)::/.test(type))) {
          const reference = `${type}::${tokens[index + 1].value}`
          names.add(reference)
          references.add(reference)
        } else error = '수신자 타입을 확정하지 못한 메서드는 지원 밖입니다'
      }
      if (value === ')' && tokens[index + 1]?.value === '(') error = '간접 호출 관계는 지원 밖입니다'
      if (['let', 'for'].includes(value)) {
        const bindingIndex = index + (tokens[index + 1]?.value === 'mut' ? 2 : 1)
        const binding = tokens[bindingIndex]?.value
        const endings = value === 'for' ? ['in'] : ['=', ':', ';']
        if (!rustTokens.name(binding) || !endings.includes(tokens[bindingIndex + 1]?.value)) error = '패턴 바인딩 관계는 지원 밖입니다'
        else { bindings.add(binding); receiverTypes.delete(binding) }
      }
      if (!rustTokens.name(value) || tokens[index - 1]?.value === 'fn') continue
      let next = index + 1
      if (tokens[next]?.value === '::' && tokens[next + 1]?.value === '<') next = end(tokens, next + 1) + 1
      if (tokens[next]?.value !== '(' || tokens[index - 1]?.value === '.') continue
      if (bindings.has(value)) error = '변수·매개변수 호출 관계는 지원 밖입니다'
      names.add(value)
      const segments = [value]
      let previous = index - 1
      while (tokens[previous]?.value === '::' && rustTokens.name(tokens[previous - 1]?.value)) {
        segments.unshift(tokens[previous - 1].value)
        previous -= 2
      }
      references.add(segments.join('::'))
    }
    return { names, references, error }
  },
}
