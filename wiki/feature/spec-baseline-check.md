---
name: spec-baseline-check
type: feature
issues: [36]
code: [plugins/bab/ci/spec-baseline.mjs, plugins/bab/ci/baseline-github.mjs, plugins/bab/ci/pr-guard.mjs, plugins/bab/ci/recheck-prs.mjs, plugins/bab/skills/spec/scripts/spec-baseline.mjs]
---

# 스펙 기준선 검사

확정 기록과 현재 본문을 비교하고 바뀐 섹션·재확정 필요·기준선 미등록·오류를 구분합니다.

## 구성 유닛

| 유닛 | 역할 |
| --- | --- |
| [readSpecSections](../unit/baseline/readSpecSections.md) | 비교할 섹션과 순서를 읽습니다 |
| [createSpecBaseline](../unit/baseline/createSpecBaseline.md) | 확정 코멘트에 넣을 기준선을 생성합니다 |
| [inspectSpecBaseline](../unit/baseline/inspectSpecBaseline.md) | 현재 본문과 최신 기준선을 비교합니다 |
| [loadBaselinePolicy](../unit/baseline/loadBaselinePolicy.md) | 기본 브랜치의 고정 커밋에서 도입 정책을 읽습니다 |
| [readBaselineIssue](../unit/baseline/readBaselineIssue.md) | 이슈·기록·상태 이력을 조회하고 검사 결과를 연결합니다 |

## 흐름

1. spec은 합의한 결정 코멘트를 본문에 반영하고 create 명령으로 기준선을 만듭니다. 사유와 기록을 코멘트로 남긴 뒤 decided로 전이합니다.
2. sync와 PR 게이트는 기본 브랜치 정책을 읽습니다. 정책이 있으면 도입 시점 이후 생성·새 확정 여부를 상태 이력으로 확인합니다.
3. 쓰기 권한이 확인된 작성자의 최신 표식 코멘트와 본문을 대조합니다. match는 내용 일치, changed는 재확정 필요, missing은 필수 기록 누락입니다.
4. 기록 없는 구형 이슈는 legacy로 남기고 내용 비교를 미검증으로 보고합니다. 입력·설정·조회·기록 오류는 error입니다.
5. CLI check는 match 0, changed·missing 1, 오류 2, legacy 3으로 종료합니다. create는 본문 파일을 읽어 기록만 출력하고 원격에 쓰지 않습니다.
6. PR에서는 Closes의 changed·missing·error를 위반으로 보고합니다. Refs는 존재만 확인하며 legacy는 위반과 별도로 요약에 표시합니다.
7. 본문 수정 후 같은 PR SHA를 재검사합니다. 재확정은 proposed 전이·새 기록·decided 전이로 검사 복구를 유발합니다.

CLI 사용법은 `node plugins/bab/skills/spec/scripts/spec-baseline.mjs create <본문 파일>`과 `check <OWNER/REPO> <이슈 번호>`입니다.
후속 결정 코멘트의 의미·충돌은 자동 해시 비교와 별개로 sync·audit이 판단합니다.

## 관련 정책

| 정책 | 규칙 |
| --- | --- |
| [확정 스펙의 내용 기준선](../policy/spec-baselines.md) | POL-baseline-01~12 |

## TC

| ID | 조건 | 동작 | 기대 결과 |
| --- | --- | --- | --- |
| FT-baseline-01 | 새 확정 기록과 같은 본문 | sync·PR 검사 | match와 통과 |
| FT-baseline-02 | What 또는 Acceptance 변경·라벨 유지 | 본문 edited 재검사 | 바뀐 섹션과 실패 |
| FT-baseline-03 | 변경 본문을 재확정 | 새 기록·상태 전이 | 같은 SHA에서 성공 복구 |
| FT-baseline-04 | Priority·라벨·일반 진행 보고만 변경 | 검사 | 내용 일치 유지 |
| FT-baseline-05 | 한글 제목·CRLF·양끝 빈 줄만 다름 | 검사 | 같은 내용으로 판정 |
| FT-baseline-06 | 값·순서·링크·코드·내부 공백 변경 | 검사 | 변경을 숨기지 않음 |
| FT-baseline-07 | 누락·중복·잘못된 기록·조회 실패 | 검사 | error 또는 게이트 실패 |
| FT-baseline-08 | 도입 전 기록 없는 이슈 | 검사 | legacy와 내용 비교 미검증 |
| FT-baseline-09 | 도입 후 새 확정의 기록 누락 | 검사 | missing과 실패 |
| FT-baseline-10 | 본문과 다른 후속 결정 코멘트 | sync·audit 판단 | 충돌과 재확정 필요 보고 |
| FT-baseline-11 | 같은 SHA의 Closes 실패와 Refs 성공 | 재검사 | SHA의 최종 상태는 실패 |
| FT-baseline-12 | 구형 in-progress 이슈를 decided로 재개 | 검사 | 새 확정으로 오인하지 않음 |
