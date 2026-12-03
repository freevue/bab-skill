---
name: maskMarkdownExamples
type: unit
module: inspection
issues: [44]
code: [plugins/bab/skills/audit/scripts/markdown.mjs]
---

# maskMarkdownExamples

Markdown의 코드 울타리와 HTML 주석을 가리고 원문의 줄 위치를 보존합니다.

## 시그니처

```javascript
export function maskMarkdownExamples(text)
```

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| text | string 또는 null 또는 undefined | 없음 | 원본 Markdown입니다 |

| 반환 | 의미 |
| --- | --- |
| string | BOM·CRLF를 정규화하고 예시·주석 문자는 공백으로 바꾸며 줄 수를 유지한 본문입니다. |

## 내부 로직

1. 입력을 normalizeText로 정규화합니다.
2. 줄 처음 0~3칸 뒤의 백틱 또는 물결표 3개 이상을 시작 울타리로 읽습니다. 같은 줄의 나머지는 언어 표기 등으로 허용합니다. 울타리 안은 같은 문자·시작 길이 이상의 닫는 울타리까지 가립니다. 닫히지 않으면 끝까지 제외합니다.
3. 닫는 울타리는 같은 문자, 시작 길이 이상이며 뒤에 공백만 있어야 합니다. 울타리 밖의 HTML 주석을 닫는 기호까지 가립니다. 닫히지 않은 주석은 본문 끝까지 가립니다. 코드 안의 주석 기호는 바깥 주석 상태를 바꾸지 않습니다.
4. 예시·주석의 줄바꿈을 보존하고 나머지 문자를 공백으로 바꿔 반환합니다.

## 사용법

```javascript
maskMarkdownExamples(text)
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [이슈 라벨 동기화](../../feature/issue-label-sync.md) | 실제 중요도만 읽습니다 |
| [마일스톤 관리](../../feature/milestones.md) | 실제 Wiki 경로만 읽습니다 |
| [검사 입력 보정](../../feature/inspection-inputs.md) | 실제 입력과 예시·경로 미확정을 구별합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-maskMarkdownExamples-01 | `# Priority\nP2` | 원문 그대로 반환 |
| UT-maskMarkdownExamples-02 | 백틱·물결표 울타리 속 제목과 TC | 각 줄의 문자만 공백으로 바꿈 |
| UT-maskMarkdownExamples-03 | 닫히지 않은 주석 또는 울타리 | 해당 위치부터 끝까지 가림 |
| UT-maskMarkdownExamples-04 | `P<!-- 설명 -->1` | 양옆 글자를 합치지 않아 P1이 되지 않음 |
