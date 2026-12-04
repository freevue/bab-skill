---
name: operational-handoff
type: feature
issues: [40]
code: []
---

# 운영 확인과 복구 인계

운영 영향 변경을 배포한 뒤 확인하고 실패하면 복구할 정보를 인계합니다.

## 구성 유닛

코드 유닛은 없습니다. [인계 절차](../../plugins/bab/skills/wiki/references/operational-handoff.md)를 sync·audit과 PR 템플릿에 연결합니다.

## 흐름

1. 운영 영향과 비적용 근거를 확인합니다.
2. 현재 대상 환경·버전·기존 절차·담당자와 미정을 기록합니다.
3. 합의한 목표에서 확인 기간·실패 기준·복구 조건과 방법을 정합니다.
4. 구현 검증과 운영 인수의 근거·상태를 분리합니다.
5. 실행 권한이 없으면 인계와 미완료 항목을 남기고 실행은 기존 요청 범위를 따릅니다.

## 관련 정책

| 정책 | 규칙 |
| --- | --- |
| [운영 인계](../policy/operational-handoff.md) | POL-operations-01~07 |

## TC

| ID | 조건 | 동작 | 기대 결과 |
| --- | --- | --- | --- |
| FT-operations-01 | 운영 영향 없음 | 인계 선택 | 비적용 이유, 전체 계획 요구 없음 |
| FT-operations-02 | 가역 운영 변경 | PR 작성 | 환경·버전·확인·기간·실패·담당·복구 연결 |
| FT-operations-03 | 비가역 데이터 변경 | 인계 작성 | 제한과 합의한 복구·후속 조치, 미정 질문 |
| FT-operations-04 | 배포 전 또는 권한·근거 없음 | audit | 구현 통과와 운영 대기·미검증 분리 |
| FT-operations-05 | 과거·다른 배포 성공 | 현재 인수 판단 | 현재 근거로 대체하지 않음 |

[완료 기준 대조](../../docs/verification/quality-completion.md)에 실제 적용과 증명 범위를 기록했습니다.
