---
name: readBaselineIssue
type: unit
module: plugins/bab/ci
issues: [36]
code: [plugins/bab/ci/baseline-github.mjs]
---

# readBaselineIssue

스펙 기준선 검사의 readBaselineIssue 계약을 정의합니다.

## 시그니처

```javascript
export function readBaselineIssue(repository, issueNumber, policy, request = requestGitHub)
```

JavaScript 선언에는 타입 표기가 없습니다. 아래 표가 허용 값의 계약입니다.

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| repository | string | 없음 | OWNER/REPO 형식의 대상입니다 |
| issueNumber | number | 없음 | 양의 안전한 정수 이슈 번호입니다 |
| policy | object 또는 null | 없음 | 고정 기본 브랜치에서 읽은 정책입니다 |
| request | function | requestGitHub | gh 인자 배열로 JSON을 조회하는 함수입니다 |

| 반환 | 의미 |
| --- | --- |
| object | 이슈 필드와 검사 결과 baseline을 반환합니다. baseline은 inspectSpecBaseline의 결과입니다. |

## 내부 로직

1. 대상과 번호를 검증하고 gh issue view로 number·state·labels·body·createdAt을 읽습니다.
2. comments REST API를 페이지 끝까지 읽습니다. 표식 코멘트 작성자의 현재 저장소 permission이 admin·maintain·write일 때만 기록 후보로 사용합니다. 권한 조회 오류는 오류이며 비작성 권한의 코멘트는 제외합니다.
3. 정책이 있으면 events REST API를 페이지 끝까지 읽습니다. 페이지와 레코드가 잘못되거나 조회가 실패하면 오류를 던집니다.
4. 기록과 이력을 포함한 입력으로 inspectSpecBaseline을 실행하고 반환한 baseline을 이슈에 연결합니다.

## 사용법

```javascript
readBaselineIssue('freevue/bab-skill', 36, policy)
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [스펙 기준선 검사](../../feature/spec-baseline-check.md) | 스펙의 확정 내용과 현재 내용을 대조합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-readBaselineIssue-01 | 여러 페이지의 기록·이력 | 최신 허용 기록으로 판정 |
| UT-readBaselineIssue-02 | 비작성 권한의 표식 | 확정 기록에서 제외 |
| UT-readBaselineIssue-03 | 조회·권한·페이지 오류 | 오류 |
