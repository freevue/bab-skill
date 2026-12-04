---
name: loadBaselinePolicy
type: unit
module: plugins/bab/ci
issues: [36]
code: [plugins/bab/ci/baseline-github.mjs]
---

# loadBaselinePolicy

스펙 기준선 검사의 loadBaselinePolicy 계약을 정의합니다.

## 시그니처

```javascript
export function loadBaselinePolicy(repository, request = requestGitHub)
```

JavaScript 선언에는 타입 표기가 없습니다. 아래 표가 허용 값의 계약입니다.

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| repository | string | 없음 | OWNER/REPO 형식의 대상입니다 |
| request | function | requestGitHub | gh 인자 배열을 받아 JSON 결과를 반환하는 조회 함수입니다 |

| 반환 | 의미 |
| --- | --- |
| object 또는 null | 검증한 version·requiredSince와 sourceCommit을 반환합니다. 확인한 기본 브랜치에 파일이 없으면 null입니다. |

## 내부 로직

1. 저장소 이름을 검증하고 GraphQL로 기본 브랜치의 커밋 SHA를 읽습니다. 조회·GraphQL 오류나 저장소·브랜치 누락은 오류입니다.
2. 고정 SHA와 .bab/spec-baselines.json으로 Blob을 조회합니다. 저장소를 확인한 상태의 object null만 설정 없음으로 반환합니다.
3. Blob이 아닌 객체·바이너리·잘못된 JSON·버전·UTC 시각은 거부합니다. 검증한 정책과 출처 SHA를 반환합니다. PR 변경본은 읽지 않습니다.

## 사용법

```javascript
loadBaselinePolicy('freevue/bab-skill')
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [스펙 기준선 검사](../../feature/spec-baseline-check.md) | 스펙의 확정 내용과 현재 내용을 대조합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-loadBaselinePolicy-01 | 기본 브랜치의 유효 정책 | 고정 출처 SHA와 정책 |
| UT-loadBaselinePolicy-02 | 확인한 커밋에 파일 없음 | null |
| UT-loadBaselinePolicy-03 | 조회·스키마·정책 오류 | 오류 |
