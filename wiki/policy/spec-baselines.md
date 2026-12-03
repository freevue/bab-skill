---
name: spec-baselines
type: policy
issues: [36]
code: []
---

# 확정 스펙의 내용 기준선

기준선은 확정한 본문의 비교 대상과 섹션별 SHA-256 식별 기록입니다. 작성자 신원이나 위변조 방지를 보증하는 서명이 아닙니다.

## 규칙

| ID | 규칙 | 근거 |
| --- | --- | --- |
| POL-baseline-01 | 새 확정·재확정은 proposed에서 decided로 전이하며 사유와 기준선을 같은 코멘트에 남깁니다. 재확정 기록은 추가하고 이전 기록은 보존합니다 | #36 |
| POL-baseline-02 | Why·What·How·Wiki·Acceptance의 내용과 순서를 비교합니다. Type·Priority·라벨과 일반 진행 코멘트는 비교 대상이 아닙니다 | #36 |
| POL-baseline-03 | 영어 제목과 기존 한글 제목을 같은 이름으로 읽습니다. CRLF·CR을 LF로 바꾸고 본문 양끝 빈 줄만 제거합니다. 내부 공백·코드·링크·조건값·순서를 보존합니다 | #36 |
| POL-baseline-04 | 코드 울타리 안의 제목은 본문입니다. 필수 섹션의 누락·중복·빈 내용은 오류입니다. 본문과 다른 후속 결정 코멘트는 sync·audit이 확인해 재확정 필요로 보고합니다 | #36 |
| POL-baseline-05 | 기록은 한 줄 HTML 주석의 bab-spec-baseline 표식과 version 1 JSON입니다. sections는 실제 순서의 name·sha256 배열이며 다섯 섹션을 한 번씩 포함합니다 | #36 |
| POL-baseline-06 | 저장소 쓰기 권한이 확인된 작성자의 최신 표식 코멘트를 검증합니다. 최신 기록 오류를 이전 기록으로 덮어 통과시키지 않습니다 | #36 |
| POL-baseline-07 | 기본 브랜치의 고정 커밋에서 .bab/spec-baselines.json을 읽습니다. version 1과 UTC requiredSince가 도입 경계이며 PR 변경본의 설정을 신뢰하지 않습니다 | #36 |
| POL-baseline-08 | 경계 이후 생성한 이슈나 새 확정·재확정에는 기준선이 필수입니다. in-progress에서 decided로 재개하는 것은 새 확정이 아니며 기존 기준선을 유지합니다 | #36 |
| POL-baseline-09 | 설정이 없거나 도입 전 확정인 이슈는 기록이 없으면 legacy입니다. 기존 라벨 게이트를 유지하고 기준선 미등록·내용 비교 미검증을 별도로 표시합니다 | #36 |
| POL-baseline-10 | 기록이 있으면 도입 경계와 무관하게 비교합니다. 새 확정의 기록 누락·조회 실패·설정 또는 기록 해석 오류는 legacy나 통과로 처리하지 않습니다 | #36 |
| POL-baseline-11 | sync 시작과 Closes 계열 참조의 PR 게이트에서 비교합니다. Refs의 존재 확인과 no-spec의 기존 적용 범위를 유지합니다 | #36 |
| POL-baseline-12 | 본문 edited와 상태 라벨 전이에서 열린 PR의 같은 SHA를 재검사합니다. 같은 SHA의 다른 열린 PR이 실패하면 성공으로 덮어쓰지 않습니다 | #36 |

표식은 `<!-- bab-spec-baseline {"version":1,"sections":[]} -->` 형식을 쓰며 sections에는 다섯 이름과 해시를 채웁니다.
새 정책은 지원하는 검사기와 workflow를 설치한 뒤 기본 브랜치에 도입 설정을 기록해 적용합니다. 기존 이슈 전체를 일괄 재확정하지 않습니다.

## 적용 기능

| 기능 | 적용 규칙 |
| --- | --- |
| [스펙 기준선 검사](../feature/spec-baseline-check.md) | POL-baseline-01~12 |
