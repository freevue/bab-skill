# v3.1.0 게시·설치 확인

2026-12-04 사용자 업데이트 지시에 따라 PR #48을 머지하고 v3.1.0 태그·Release를 게시했습니다.
머지 b284a93과 후보 5760157은 전체 파일 내용이 같습니다. 태그는 머지 커밋을 가리킵니다.
게시 ZIP을 다시 내려받아 후보 SHA-256과 일치함을 확인했습니다.
main의 [회귀](https://github.com/freevue/bab-skill/actions/runs/47233712275)와 [가드](https://github.com/freevue/bab-skill/actions/runs/47233712333)가 통과했습니다.

## 실제 이벤트 검사

#36은 ancestry 통합 시 자동 종료돼 실제 검증을 위해 사유를 남기고 재오픈했습니다.
PR #49의 SHA 3533dd6b8cd007307505242a0698e567d846c343을 고정했습니다.
실제 이슈 What에 임시 문장을 넣어 issues.edited를 발생시키고 실패를 관측한 뒤 원문을 복원했습니다.
새 PR 커밋 없이 같은 SHA에서 성공을 관측했습니다. 원문 기준선은 match입니다.

| 관측 | 근거 |
| --- | --- |
| 내용 변경 실패 | [실패 Actions](https://github.com/freevue/bab-skill/actions/runs/47234226895), [원본 상태](evidence/release-event-failure.json) |
| 원문 복원 성공 | [성공 Actions](https://github.com/freevue/bab-skill/actions/runs/47234278014), [원본 상태](evidence/release-event-success.json) |

초기 시도는 앞선 실패 상태를 읽어 유효한 반례 근거로 사용하지 않았습니다.
시간 조건을 추가하고 대기열이 정리된 뒤 위 두 결과를 새로 관측했습니다.
이슈 자동 종료로 생긴 중복 대기 작업 일부는 취소했으며 통과로 계산하지 않았습니다.

## 설치와 적용

Codex 마켓플레이스는 이전 ref에 고정돼 v3.1.0으로 다시 등록한 뒤 bab을 갱신했습니다.
Claude Code도 이전 마켓플레이스 ref를 v3.1.0으로 갱신하고 기존 local 범위에서 설치를 갱신했습니다.
기존 비활성 설정은 유지했습니다. 다른 플러그인의 범위·활성 상태는 바꾸지 않았습니다.
두 캐시의 84개 파일이 게시한 플러그인 트리와 바이트 단위로 일치하며 추출본·Claude 설치본의 validate도 통과했습니다.

현재 대화의 규칙을 소급 변경했다고 주장하지 않습니다.
Codex 새 대화와 Claude 재시작 후의 실제 발견·사용은 후속 확인입니다. 소비 저장소의 설치·CI를 일괄 변경하지 않았습니다.
소비 환경별 인수와 관측 기간은 미검증이며 실패 시 플러그인·uses·bab-ref를 이전 검증 버전으로 함께 복귀합니다.
