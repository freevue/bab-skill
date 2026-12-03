---
name: inspection-inputs
type: feature
issues: [44]
code: [plugins/bab/skills/audit/scripts/markdown.mjs, plugins/bab/ci/drift/usage.mjs]
---

# 검사 입력 보정

공용 Markdown 판독과 소스 경로에 따른 사용 대조로 잘못된 통과·차단을 줄입니다.

## 구성 유닛

| 유닛 | 역할 |
| --- | --- |
| [maskMarkdownExamples](../unit/inspection/maskMarkdownExamples.md) | 예시와 주석을 판정에서 제외합니다 |
| [readRust](../unit/drift/readRust.md) | Rust 호출의 전체 경로와 별칭을 읽습니다 |
| [readUnitUsage](../unit/inspection/readUnitUsage.md) | 소스 위치가 확인되는 유닛과 미검증을 구분합니다 |

## 흐름

1. Markdown 판독기는 줄 위치를 유지하면서 코드 울타리·HTML 주석을 가립니다. wiki 구조·중요도·큐가 같은 결과를 사용합니다.
2. 소스 판독기는 주석·문자열·템플릿·표현식 시작의 정규식과 실제 선언을 구별합니다. 원문 시그니처와 기본값은 보존합니다.
3. 공개 문서 누락은 종류·파일·이름으로 검사합니다. 기능 관계는 같은 파일이나 직접 import·모듈 경로로 확인합니다.
4. Rust crate 루트는 src/lib.rs·src/main.rs이며 상대 모듈과 crate·self·super 경로의 파일·mod.rs를 대조합니다. 외부 crate·재export·별칭 설정을 해결할 수 없으면 미검증입니다.
5. 큐는 충돌 상태와 잘못된 후보 경로를 제외합니다. 보호 경로의 오류는 보호 범위를 알 수 없으므로 중단합니다.
6. 새 감시 이슈는 버그 종류를 사용합니다. 이력의 종류와 기존 이슈 내용은 보존합니다.

정규식 판독은 식 시작·대입·return 등 지원하는 어휘 문맥을 사용합니다. 완전한 JS·TS 또는 Rust 컴파일 검증을 제공하지 않습니다.

## 관련 정책

| 정책 | 규칙 |
| --- | --- |
| [검사 입력의 판독](../policy/inspection-inputs.md) | POL-inspection-01~08 |

## TC

| ID | 조건 | 동작 | 기대 결과 |
| --- | --- | --- | --- |
| FT-inspection-01 | 두 파일의 동명 export | 문서 누락 검사 | 다른 파일의 누락 검출 |
| FT-inspection-02 | 문자열·정규식의 가짜 호출·선언 | 형상·구성 검사 | 실제 코드로 세지 않음 |
| FT-inspection-03 | 실제 함수·나눗셈·import·문자열 타입 | 검사 | 기존 의미 보존 |
| FT-inspection-04 | 코드·주석 안의 가짜 제목·TC·P0 | 문서·중요도 검사 | 실제 본문만 판독 |
| FT-inspection-05 | 상태 충돌 P0와 정상 P1 | 큐 선택 | P0 제외 사유와 P1 선택 |
| FT-inspection-06 | 점·상위 경로·wiki 밖 경로 | 큐 선택 | 충돌 검출·잘못된 후보 제외 |
| FT-inspection-07 | Rust 부정·필드·매크로·메서드 | 기능 검사 | 부정·필드 허용, 나머지 미검증 |
| FT-inspection-08 | 다른 모듈의 동명 호출 | 기능 검사 | 이름만으로 통과시키지 않음 |
| FT-inspection-09 | 새 감시 이슈와 기존 종류 | 생성·갱신 | 새 Type 버그, 이력 보존 |

[검증 기록](../../docs/verification/inspection-inputs.md)에 실패 반례, 통과 결과와 검증 범위를 남깁니다.
