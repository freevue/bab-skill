---
name: inspectSpecBaseline
type: unit
module: plugins/bab/ci
issues: [36]
code: [plugins/bab/ci/spec-baseline.mjs]
---

# inspectSpecBaseline

스펙 기준선 검사의 inspectSpecBaseline 계약을 정의합니다.

## 시그니처

```javascript
export function inspectSpecBaseline(issue, policy)
```

JavaScript 선언에는 타입 표기가 없습니다. 아래 표가 허용 값의 계약입니다.

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| issue | object | 없음 | body·createdAt·comments·events를 가진 이슈입니다. comments는 쓰기 권한을 확인한 기록만 포함합니다 |
| policy | object 또는 null | 없음 | version 1·requiredSince를 가진 정책 또는 도입 전 null입니다 |

| 반환 | 의미 |
| --- | --- |
| object | status는 match·changed·legacy·missing·error입니다. changedSections 배열과 message를 반환하며 본문·개인정보 원문은 결과에 넣지 않습니다. |

## 내부 로직

1. 정책과 도입 관련 시각·상태 이력을 검증합니다. 도입 후 생성 또는 새 확정은 기준선 필수입니다. in-progress에서 decided로의 재개는 새 확정에서 제외합니다.
2. 현재 본문을 읽고 섹션별 해시를 계산합니다. 기록이 없는 구형 이슈라도 본문 오류를 숨기지 않습니다.
3. 최신 bab-spec-baseline 표식 코멘트를 선택합니다. 기록이 없으면 필수인 경우 missing, 아니면 legacy를 반환합니다.
4. 최신 기록의 JSON·버전·이름 중복·다섯 이름·64자리 해시를 검증합니다. 오류를 이전 기록으로 숨기지 않습니다.
5. 순서와 섹션별 해시를 비교합니다. 다르면 changed와 바뀐 섹션을, 같으면 match를 반환합니다.
6. 정책·본문·기록·상태 이력의 오류는 error로 반환합니다. 일반 코멘트의 의미 판단은 하지 않습니다.

## 사용법

```javascript
inspectSpecBaseline(issue, policy)
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [스펙 기준선 검사](../../feature/spec-baseline-check.md) | 스펙의 확정 내용과 현재 내용을 대조합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-inspectSpecBaseline-01 | 같은 본문과 최신 기록 | match |
| UT-inspectSpecBaseline-02 | 조건·순서·공백 변경 | changed와 변경 항목 |
| UT-inspectSpecBaseline-03 | 구형 기록 없음 | legacy |
| UT-inspectSpecBaseline-04 | 새 확정 기록 없음 | missing |
| UT-inspectSpecBaseline-05 | 잘못된 최신 기록·입력 | error |
