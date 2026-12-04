# v3.1.0 업데이트 준비 검증

2026-12-04 [#46](https://github.com/freevue/bab-skill/issues/46)의 통합 후보 기록입니다.
기준 main은 aa43b3ce4e38315b9fb06c4f853a8937514c3a9a, 후보 브랜치는 codex/46-v3.1.0-preparation입니다.
태그·Release·사용자 설치·소비 저장소의 배포는 실행하지 않았습니다.

## 포함한 변경

기존 PR #42·#43·#45의 ancestry와 변경을 로컬 후보에 merge commit으로 보존했습니다.
workflow 설명과 wiki 인덱스·이력의 충돌은 두 변경을 모두 유지해 해소했습니다.
#38~#41과 #47은 각각 확정 근거·내용 기준선·시작·명세·구현 커밋을 기록했습니다.
이슈는 통합 PR의 검토를 위해 진행 상태이며 준비만으로 닫지 않았습니다.

| 범위 | 완료 기준별 근거 |
| --- | --- |
| #36 | [기준선 검증](spec-baselines.md). 실제 배포 후 issues.edited의 현재 SHA 재검사는 운영 인수에서 별도 확인 |
| #37 | [위험 기준 검증](risk-based-acceptance.md)과 [실제 적용](risk-based-acceptance-forward.md) |
| #38~#41 | [완료 기준 대조](quality-completion.md), 고정 사례의 실제 응답·반복·운영·설계 결과 |
| #44 | [입력 판독 검증](inspection-inputs.md). 통합 후에도 기존 반례 포함 |
| #47 | [Rust 검증](rust-extension.md). 실제 Cargo 결과와 형상 미검증 분리 |
| 독립 감사 | [감사 기록](update-independent-audit.md). 수신자 가림 High의 발견·보정·8개 CLI 재검증 |

## 로컬 검사

| 검사 | 실제 결과 |
| --- | --- |
| Node | v24.22.3, macOS arm64 |
| 통합 전체 회귀 | 243 통과, 실패·건너뜀 0 |
| Rust 실제 도구 | cargo·rustc 1.100.1, rustfmt 1.11.0, clippy 0.1.100 |
| 실제 native fixture | fmt·workspace clippy·workspace test 종료 0. 단위 1 통과·실패 0, doctest 0 |
| wiki 구조·형상 | 명세 71페이지 pass, 실제 위반·미검증 0 |
| 문장 비교 | main의 Markdown과 후보 비교, 새 위반 0 |
| 플러그인 | Claude plugin validate 통과, 두 manifest 버전 3.1.0 일치 |
| 스킬 형식 | spec·wiki·audit quick_validate 통과. sync의 기존 disable-model-invocation 필드는 범용 검사기의 지원 범위 밖이라 보존 |
| 변경 형식 | git diff --check 통과 |

초기 통합 전체 실행은 243개 중 기존의 단순 impl 미지원 TC 1개가 실패했습니다.
새 지원 계약에 맞게 해당 반례를 trait impl로 바꾸고 관련 22개를 재검사했습니다.
최종 전체 243개를 별도로 실행해 모두 통과한 결과를 확인했습니다.
이전의 부분 성공으로 전체 통과를 대신하지 않았습니다.

판독·큐 반례, 기준선·GitHub 조회의 회귀와 Cargo 실행의 가짜 도구 검사는 Node 회귀에 포함됩니다.
실제 Rust 컴파일·실행과 자연어 스킬 적용은 별도의 기록입니다.
전체 테스트 성공을 실제 소비 프로젝트의 권한·성능·복구나 운영 인수 성공으로 확대하지 않습니다.

## 버전·CI·패키지

배포용 setup workflow의 uses·bab-ref는 v3.1.0입니다. 새 태그 게시 뒤에 소비 저장소에 적용합니다.
자체 CI는 같은 커밋의 로컬 재사용 workflow와 이벤트 github.sha를 사용합니다.
따라서 미게시 태그를 먼저 만들지 않아도 현재 후보의 스크립트를 검증할 수 있습니다.
쓰기 이벤트에 PR head SHA를 넘기지 않으며, 실제 이벤트 동작은 공개 후 현재 환경에서 확인합니다.

통합 PR의 현재 커밋 CI는 PR 본문에 실행 링크와 결과를 연결합니다.
이벤트 조건으로 생략된 작업은 통과로 계산하지 않습니다.
이 기록의 로컬 검사는 CI 실행을 대신하지 않습니다.

후보 ZIP은 커밋의 plugins/bab 트리를 bab/ 접두사로 패키징합니다.
추출한 모든 파일의 경로·내용을 후보 트리와 대조하고 두 manifest·설치 템플릿과 플러그인 로더 형식을 확인합니다.

후보 ZIP 84개 파일이 Git 트리와 바이트 단위로 일치했고 추출본의 Claude plugin validate도 통과했습니다.
[패키지 근거](evidence/package-candidate.json)에 트리 식별값·파일 수·ZIP 해시를 보존했습니다.
변경 Markdown의 실제 로컬 링크 485개도 확인했으며 누락은 0개입니다. 템플릿 자리표시 4개는 제외했습니다.
새 호스트 대화에서의 실제 발견·사용은 게시·설치 이후의 인수로 남깁니다.

## 선택 근거와 재검토

실제 비교한 통합 방법은 기존 브랜치 merge와 변경별 cherry-pick이었습니다.
합의·검증 이력을 보존하려 merge를 선택했고 통합 PR의 diff가 커지는 단점을 수용했습니다.
검토 단위 분리가 어려워지면 이 ancestry에서 이슈별 변경을 다시 나누는 방법을 재검토합니다.

CI는 공개 태그를 먼저 만드는 방법과 로컬 재사용 workflow를 비교했습니다.
아직 게시하지 않은 후보를 검증하려 로컬 workflow·이벤트 SHA를 선택했습니다.
소비 템플릿은 공개 버전을 고정하며, 쓰기 이벤트의 신뢰 경계가 바뀌면 이 선택을 다시 검토합니다.
GitHub의 [로컬 재사용 workflow](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows#calling-a-reusable-workflow)와 [이벤트 SHA](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request_target) 정본을 대조했습니다.

Rust는 전체 컴파일러 분석 도입과 기존 판독기·명시 Cargo 검사를 비교했습니다.
사용자가 선택한 범위에 따라 후자를 적용했습니다. 범위 해석과 임의 매크로 의미 분석의 제한을 수용했습니다.
불명 바인딩·pipe 구간을 정밀하게 지원해야 하면 범위 해석이 가능한 판독기를 별도 스펙으로 검토합니다.
이 선택의 성능·비용을 측정했다고 주장하지 않습니다.

## 남은 운영 인수

[릴리스 노트](../releases/v3.1.0.md)에 게시·설치 순서, 실패·복구와 미정 담당·확인 기간을 준비했습니다.
실제 태그·Release 게시, 소비 CI 갱신, 새 호스트 대화 로딩과 현재 환경의 운영 확인은 대기입니다.
준비 단계에서 사용자 설치나 운영 데이터를 바꾸지 않았습니다.
