---
name: readSpecSections
type: unit
module: plugins/bab/ci
issues: [36]
code: [plugins/bab/ci/spec-sections.mjs]
---

# readSpecSections

스펙 기준선 검사의 readSpecSections 계약을 정의합니다.

## 시그니처

```javascript
export function readSpecSections(body)
```

JavaScript 선언에는 타입 표기가 없습니다. 아래 표가 허용 값의 계약입니다.

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| body | string | 없음 | 이슈 본문 원문입니다 |

| 반환 | 의미 |
| --- | --- |
| array | 실제 순서의 `{name, content}` 배열입니다. name은 Why·What·How·Wiki·Acceptance이며 각각 한 번 존재합니다. |

## 내부 로직

1. 문자열이 아니면 오류를 던집니다. CRLF·CR을 LF로 바꾸고 본문 양끝의 빈 줄만 제거합니다.
2. 코드 울타리 밖에서 영어·기존 한글 섹션 제목을 인식합니다. Why=왜, What=무엇을, How=어떻게, Wiki=관련 wiki, Acceptance=검증 기준을 같은 이름으로 읽습니다.
3. Type·종류·Priority·중요도와 비교 섹션 제목을 경계로 삼습니다. 그 외 하위 제목과 울타리 안 내용은 그대로 보존합니다.
제목 행과 그 줄바꿈은 내용에서 제외합니다. 다음 제목 전의 본문 행을 LF로 합치며 실제 빈 행은 보존합니다.

4. 다섯 필수 섹션의 누락·중복·빈 내용을 거부합니다. 실제 섹션 순서와 내부 공백·링크·코드·내용을 보존해 반환합니다.

## 사용법

```javascript
readSpecSections(body)
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [스펙 기준선 검사](../../feature/spec-baseline-check.md) | 스펙의 확정 내용과 현재 내용을 대조합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-readSpecSections-01 | 영문 본문과 한글 제목·CRLF 변형 | 같은 이름·내용 |
| UT-readSpecSections-02 | 울타리 안 가짜 제목과 내부 공백 | 본문에 보존 |
| UT-readSpecSections-03 | 누락·중복·빈 섹션 | 오류 |
