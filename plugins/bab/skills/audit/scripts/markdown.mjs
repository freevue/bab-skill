import { normalizeText } from './frontmatter.mjs'

/** 예시·주석을 가리고 줄 위치를 보존합니다. @see wiki/unit/inspection/maskMarkdownExamples.md */
export function maskMarkdownExamples(text) {
  let fence
  let comment = false
  return normalizeText(text).split('\n').map((line) => {
    if (fence) {
      const closing = line.match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/)
      if (closing && closing[1][0] === fence.mark && closing[1].length >= fence.length) fence = undefined
      return ' '.repeat(line.length)
    }
    let prose = ''
    for (let cursor = 0; cursor < line.length;) {
      if (!comment && line.startsWith('<!--', cursor)) comment = true
      if (comment && line.startsWith('-->', cursor)) {
        comment = false
        prose += '   '
        cursor += 3
      } else {
        prose += comment ? ' ' : line[cursor]
        cursor += 1
      }
    }
    const opening = prose.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
    if (!opening) return prose
    fence = { mark: opening[1][0], length: opening[1].length }
    // 코드 예시의 주석 표식은 울타리 밖에 영향을 주지 않습니다.
    comment = false
    return ' '.repeat(line.length)
  }).join('\n')
}
