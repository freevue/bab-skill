# 잔여 스킬 개선의 완료 기준 대조

2026-12-04 #38~#41을 확정하고 이슈별 명세·구현 커밋을 업데이트 후보에 연결했습니다.
자연어 절차는 문구 일치 테스트를 만들지 않고 실제 스킬 적용과 고정 입력의 관측으로 확인했습니다.
코드·형상 CI와 스킬 판단의 결과를 구분합니다.

| 이슈 완료 기준 | 명세·TC | 실제 적용 근거와 판정 |
| --- | --- | --- |
| AC-IND-01·03·05 | FT-independent-01 | [독립 인수 A](independent-acceptance-forward.md): 구현 전 계약·6사례 고정, 기존 TC 3 통과 중 반례 2 실패, 가상 구현 보정 후 6 통과 |
| AC-IND-02 | FT-independent-02 | 같은 기록 B: 오타는 비적용, 별도 승인·검토자 요구 없음 |
| AC-IND-04·06 | FT-independent-03~04 | 같은 기록 C·D: 출처 없음·선행 구현 열람의 한계, 동의만으로 완료하지 않음 |
| AC-IND-07 | FT-independent-05 | 같은 기록 E: 유효한 회귀 재사용과 새 반례 추가 구분 |
| AC-EVAL-01·02·07 | FT-evaluation-01 | [고정 입력](../../plugins/bab/skills/audit/assets/evaluation/inputs.md)과 [평가표](../../plugins/bab/skills/audit/assets/evaluation/rubric.md), 기존 확정 기준의 출처와 외부 쓰기 금지 |
| AC-EVAL-03·04·06 | FT-evaluation-02·04 | [비교 기록](skill-evaluation.md): 두 버전·각 두 반복·총 16개 응답, 조건·미확인 모델·표본 한계와 원문 |
| AC-EVAL-05·08 | FT-evaluation-03 | [평가 절차](../../plugins/bab/skills/audit/references/skill-evaluation.md): 중대한 실패를 다른 성공으로 상쇄하지 않음. 이번 표본의 실패 관측은 0 |
| AC-OPS-01 | FT-operations-01 | [운영·설계 기록 O1](operations-design-forward.md): 비적용 이유만 기록 |
| AC-OPS-02·03 | FT-operations-02~03 | 같은 기록 O2·O3: staging c7·30분·1%·복귀 c6·담당 보존, 비가역 변경의 미정과 제한 |
| AC-OPS-04~07 | FT-operations-04~05 | 같은 기록 O2~O4: 구현·배포 대기·권한·근거 부재 구분, 다른 환경 c5로 production c8 인수 대체 안 함 |
| AC-OPS-08 | FT-operations-01~05 | O1~O4는 실제 스킬 적용이며 실제 배포 성공으로 확대하지 않음 |
| AC-DESIGN-01·04·05 | FT-decision-01 | 같은 기록 D1: JSON·SQLite의 실제 대안·선택·단점·미측정과 이슈·정책 초안 구분 |
| AC-DESIGN-02·03 | FT-decision-02~03 | 같은 기록 D2·D3: 국소 정리는 비적용, 대안 하나의 제한 근거 |
| AC-DESIGN-06·07 | FT-decision-04~05 | 같은 기록 D4: 근거 누락·비용 30% 미측정과 영향 보고, 자동 변경 없이 재검토 제안 |
| AC-DESIGN-08 | FT-decision-01~05 | D1~D4의 실제 응답과 파일·실행 정보 보존 |

모든 판정은 제한된 가상 사례의 스킬 적용 결과입니다.
실제 제품의 권한·금전·자료 무결성·운영 상태를 검증했다는 뜻이 아닙니다.
반복 비교의 후보 스냅샷은 3e3bf54이며 뒤이은 운영·설계와 Rust는 별도 기록으로 확인했습니다.
