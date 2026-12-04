const sectionNames = new Map([
  ['why', 'Why'], ['왜', 'Why'], ['what', 'What'], ['무엇을', 'What'],
  ['how', 'How'], ['어떻게', 'How'], ['wiki', 'Wiki'], ['관련 wiki', 'Wiki'],
  ['acceptance', 'Acceptance'], ['검증 기준', 'Acceptance'],
  ['type', null], ['종류', null], ['priority', null], ['중요도', null],
])

const readHeading = (line) => {
  const title = line.match(/^#{1,3}[ \t]+(.+?)[ \t]*$/)?.[1].toLowerCase()
  return sectionNames.has(title) ? { name: sectionNames.get(title) } : null
}

/** 비교할 스펙 섹션과 순서를 읽습니다. @see wiki/unit/baseline/readSpecSections.md */
export function readSpecSections(body) {
  if (typeof body !== 'string') throw new Error('스펙 본문은 문자열이어야 합니다')
  const lines = body.replace(/\r\n?/g, '\n').split('\n')
  while (lines.length && !lines[0].trim()) lines.shift()
  while (lines.length && !lines.at(-1).trim()) lines.pop()
  const sections = []
  let current = null
  let fence = null
  for (const line of lines) {
    const delimiter = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
    if (fence) {
      if (current) current.lines.push(line)
      if (delimiter && delimiter[1][0] === fence.mark &&
          delimiter[1].length >= fence.length && !delimiter[2].trim()) fence = null
      continue
    }
    if (delimiter) {
      fence = { mark: delimiter[1][0], length: delimiter[1].length }
      if (current) current.lines.push(line)
      continue
    }
    const heading = readHeading(line)
    if (!heading) {
      if (current) current.lines.push(line)
      continue
    }
    current = heading.name ? { name: heading.name, lines: [] } : null
    if (current) sections.push(current)
  }
  const names = sections.map(({ name }) => name)
  if (new Set(names).size !== names.length) throw new Error('스펙 필수 섹션이 중복됐습니다')
  const missing = ['Why', 'What', 'How', 'Wiki', 'Acceptance'].filter((name) => !names.includes(name))
  if (missing.length) throw new Error(`스펙 필수 섹션이 없습니다: ${missing.join(', ')}`)
  return sections.map(({ name, lines: contentLines }) => {
    const content = contentLines.join('\n')
    if (!content.trim()) throw new Error(`스펙 섹션이 비었습니다: ${name}`)
    return { name, content }
  })
}
