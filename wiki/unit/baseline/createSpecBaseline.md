---
name: createSpecBaseline
type: unit
module: plugins/bab/ci
issues: [36]
code: [plugins/bab/ci/spec-baseline.mjs]
---

# createSpecBaseline

스펙 기준선 검사의 createSpecBaseline 계약을 정의합니다.

## 시그니처

```javascript
export function createSpecBaseline(body)
```

JavaScript 선언에는 타입 표기가 없습니다. 아래 표가 허용 값의 계약입니다.

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| body | string | 없음 | 확정할 이슈 본문입니다 |

| 반환 | 의미 |
| --- | --- |
| string | 내용 기준선 안내와 한 줄 bab-spec-baseline 주석입니다. version 1, sections 배열의 name·sha256을 포함합니다. |

## 내부 로직

1. readSpecSections로 필수 섹션을 읽습니다. 오류는 호출자에게 전달합니다.
2. 각 content의 UTF-8 SHA-256을 64자리 소문자 16진수로 계산합니다. 순서대로 name·sha256을 기록합니다.
3. version 1과 sections를 한 줄 JSON으로 직렬화해 HTML 주석에 넣고 안내와 함께 반환합니다. 원격 쓰기는 하지 않습니다.

## 사용법

```javascript
createSpecBaseline(body)
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [스펙 기준선 검사](../../feature/spec-baseline-check.md) | 스펙의 확정 내용과 현재 내용을 대조합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-createSpecBaseline-01 | 유효한 본문 | 다섯 이름과 고정 SHA-256 기록 |
| UT-createSpecBaseline-02 | 잘못된 본문 | 오류 |
