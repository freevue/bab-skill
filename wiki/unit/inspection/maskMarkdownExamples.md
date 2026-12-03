---
name: maskMarkdownExamples
type: unit
module: inspection
issues: [44]
code: [plugins/bab/skills/audit/scripts/markdown.mjs]
---

# maskMarkdownExamples

검사 입력을 판독하고 확인한 결과의 경계를 반환합니다.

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
2. 울타리 안은 같은 문자·시작 길이 이상의 닫는 울타리까지 가립니다. 닫히지 않으면 끝까지 제외합니다.
3. 울타리 밖의 HTML 주석을 닫는 기호까지 가립니다. 코드 안의 주석 기호는 바깥 주석 상태를 바꾸지 않습니다.
4. 예시·주석의 줄바꿈을 보존하고 나머지 문자를 공백으로 바꿔 반환합니다.

## 사용법

```javascript
maskMarkdownExamples(text)
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [검사 입력 보정](../../feature/inspection-inputs.md) | 실제 입력과 예시·경로 미확정을 구별합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-maskMarkdownExamples-01 | 지원하는 실제 입력 | 원래 의미와 판정 유지 |
| UT-maskMarkdownExamples-02 | 가짜 예시 또는 관계 미확정 | 제외 또는 미검증 |
