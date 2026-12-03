# 검사 입력·큐 판정 보정 검증

2026-12-04, [#44](https://github.com/freevue/bab-skill/issues/44)의 검증 기록입니다.
기준은 main의 aa43b3ce4e38315b9fb06c4f853a8937514c3a9a입니다.
macOS의 Node.js v24.22.3에서 실행했습니다. 의존성을 추가하지 않았습니다.

## 변경과 완료 기준

| 완료 기준 | wiki TC | 실행 근거와 결과 |
| --- | --- | --- |
| AC-QUALITY-01 동명 공개 선언 구별 | FT-inspection-01 | inspection-inputs.test.mjs에서 파일별 누락 검출 통과 |
| AC-QUALITY-02 리터럴과 실제 코드 구별 | FT-inspection-02~03 | 가짜 문자열·정규식·템플릿 호출 제외, 실제 import·템플릿 표현식 호출·나눗셈·문자열 기본값 보존 통과 |
| AC-QUALITY-03 Markdown 예시 제외 | FT-inspection-04 | 백틱·물결표 울타리와 HTML 주석의 제목·TC·P0·Wiki 경로 제외 통과 |
| AC-QUALITY-04 충돌 상태 제외 | FT-inspection-05 | decided+proposed P0를 건너뛰고 정상 P1 선택 통과 |
| AC-QUALITY-05 경로 정규화와 보호 | FT-inspection-06 | 점·상위 경로·앵커 통합, wiki 밖·URL·절대 경로 거부, blocked 보호 통과 |
| AC-QUALITY-06 Rust 호출 판정 | FT-inspection-07~08 | 부정·필드 허용, 메서드·매크로 미지원 유지, 동명 모듈·별칭·self·super 구별 통과 |
| AC-QUALITY-07 이슈 종류 호환 | FT-inspection-09 | 새 Type 버그 생성, 과거 Type 드리프트와 사람이 쓴 본문 보존 통과 |
| AC-QUALITY-08 회귀·문서·CI | 아래 명령 | 로컬 결과와 현재 PR 커밋의 CI를 구분해 기록 |

정책은 [검사 입력의 판독](../../wiki/policy/inspection-inputs.md), 기능은 [검사 입력 보정](../../wiki/feature/inspection-inputs.md)에 있습니다.

## 실패 후 통과

명세 커밋 fd3da08 다음에 반례 8건을 684cb55로 기록했습니다.
구현 전 8건이 모두 실패했고 보정 후 모두 통과했습니다.
추가로 import 경로·Rust 모듈과 미검증 보호를 포함한 반례 5건을 검사했습니다.
템플릿 표현식의 정규식에 닫는 중괄호가 있는 반례도 실패를 확인한 뒤 보정했습니다.

기존 큐 fixture는 상태 라벨을 생략하고 있었습니다.
실제 API 응답처럼 status:decided를 넣었으며 중요도·마일스톤·상한 기대값은 유지했습니다.
과거 중요도 TC 16~19는 예시·주석을 제외하는 새 계약에 맞춰 명세와 기대값을 함께 바꿨습니다.

## 로컬 실행 결과

| 명령 | 결과 |
| --- | --- |
| `node --test test/*.test.mjs` | 200 통과, 실패·건너뜀 0 |
| `node plugins/bab/skills/audit/scripts/wiki-check.mjs wiki` | 위반 0 |
| `node plugins/bab/ci/drift-check.mjs . --json` | pass, 명세 49페이지 검사, 실제 위반·미검증 0 |
| `node plugins/bab/ci/prose-diff.mjs <main Markdown 스냅샷> .` | 새 문장 위반 0 |
| `claude plugin validate plugins/bab` | 통과 |
| `uv run --with pyyaml python <skill-creator>/scripts/quick_validate.py plugins/bab/skills/spec` | 통과 |
| `git diff --check` | 통과 |

main의 Markdown 스냅샷은 동일 체크아웃의 무시되는 임시 폴더에 만들었습니다.
검사 뒤 이번 작업의 임시 파일만 정리합니다.
CI 결과는 PR의 현재 커밋에 연결된 실행에서 확인합니다.

## 범위와 제한

이 브랜치는 main에서 분리했으며 #36·#37의 미병합 구현을 포함하지 않습니다.
전체 컴파일러나 모듈 해석기를 추가하지 않았습니다.
JS·TS는 지원하는 어휘 문맥과 상대 named import 후보 경로를 비교합니다.
Rust는 src/lib.rs·src/main.rs를 루트로 하는 통상적인 파일 배치를 비교합니다.
사용자 지정 모듈 경로·외부 crate·재export 관계를 해결했다고 주장하지 않습니다.

관계를 확정할 수 없는 기능은 unsupported-syntax와 미검증으로 남깁니다.
해당 wiki·code 경로를 검사 완료나 자동 해소 근거에 포함하지 않는 반례도 통과했습니다.
실제 소비 저장소의 설치·사용 검증과 머지·릴리스는 수행하지 않았습니다.
