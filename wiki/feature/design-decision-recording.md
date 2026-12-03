---
name: design-decision-recording
type: feature
issues: [41]
code: []
---

# 설계 결정 기록

설계를 선택한 이유와 다시 검토할 조건을 기존 이슈와 wiki에 기록합니다.

## 구성 유닛

코드 유닛은 없습니다. [설계 기록 절차](../../plugins/bab/skills/wiki/references/design-decisions.md)를 spec·wiki·audit과 템플릿에 연결합니다.

## 흐름

1. 이번 설계의 영향·변경 비용으로 적용 여부를 정합니다.
2. 실제 비교한 대안·선택 이유·단점·재검토 조건을 기존 Why·How에 적습니다.
3. 사실·가정·측정 여부와 대안이 하나인 이유를 구분합니다.
4. 계속 적용할 제약과 재검토 조건을 wiki 정책에 옮기고 이슈를 연결합니다.
5. audit은 누락과 영향을 보고하고 조건 변화에는 스펙 변경을 제안합니다.

## 관련 정책

| 정책 | 규칙 |
| --- | --- |
| [설계 판단의 근거](../policy/design-decisions.md) | POL-decision-01~07 |

## TC

| ID | 조건 | 동작 | 기대 결과 |
| --- | --- | --- | --- |
| FT-decision-01 | 공개 계약·저장 방식 설계 | spec·wiki 작성 | 대안·선택·단점·재검토 조건과 이슈 연결 |
| FT-decision-02 | 오타·국소 정리 | 적용 판단 | 비적용 이유, 별도 문서·승인 요구 없음 |
| FT-decision-03 | 대안 하나·미측정 성능 | 기록 | 제한 근거, 가정·미검증 표시 |
| FT-decision-04 | 기록 대상 설계의 근거 누락 | audit | 누락과 영향 보고, 임의 결정 없음 |
| FT-decision-05 | 재검토 조건 충족 | 후속 판단 | 기존 근거와 바뀐 조건으로 제안, 자동 변경 없음 |

[완료 기준 대조](../../docs/verification/quality-completion.md)에 실제 적용과 증명 범위를 기록했습니다.
