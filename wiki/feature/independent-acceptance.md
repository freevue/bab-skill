---
name: independent-acceptance
type: feature
issues: [38]
code: []
---

# 독립 인수 사례 검토

구현과 TC가 공유한 잘못된 기대 동작을 공개 계약의 반례로 확인합니다.

## 구성 유닛

코드 유닛은 없습니다. [공통 절차](../../plugins/bab/skills/sync/references/independent-acceptance.md)를 spec·sync·audit이 사용합니다.

## 흐름

1. 실제 피해 가능성으로 적용·비적용을 정합니다.
2. 구현을 보기 전에 출처·버전·입력·기대 결과와 먼저 본 자료를 기록합니다.
3. 합의한 허용·거부·실패 경계에서 추가 반례를 선택합니다.
4. 구현·기존 TC와 대조한 뒤 실제로 실행한 결과와 미검증을 구분합니다.
5. 검토자 동의보다 계약 근거를 우선하고 유효한 실행 기록을 재사용합니다.

## 관련 정책

| 정책 | 규칙 |
| --- | --- |
| [독립 인수와 반례](../policy/independent-acceptance.md) | POL-independent-01~06 |

## TC

| ID | 조건 | 동작 | 기대 결과 |
| --- | --- | --- | --- |
| FT-independent-01 | 소유자만 읽는 계약과 잘못된 구현 | 계약에서 인수 사례를 정한 뒤 실행 | 타인 접근 반례로 기존 TC의 누락 검출 |
| FT-independent-02 | 오타 수정 | 적용 판단 | 비적용 이유, 별도 검토자·승인 일괄 요구 없음 |
| FT-independent-03 | 출처 없거나 충돌한 기대값과 검토자 동의 | 인수 판단 | 미정·미검증, 완료 선언 없음 |
| FT-independent-04 | 구현·테스트를 이미 읽음 | 독립성 기록 | 먼저 본 자료와 한계 공개 |
| FT-independent-05 | 유효한 기존 실행과 새 반례 | 검증 계획 | 기존 결과 재사용, 새 반례만 추가 |

[완료 기준 대조](../../docs/verification/quality-completion.md)에 실제 적용과 증명 범위를 기록했습니다.
