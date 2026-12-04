---
name: rust-verification
type: feature
issues: [47]
code: [plugins/bab/skills/audit/scripts/rust-check.mjs]
---

# Rust 실행 검증

형상 판독과 Rust 도구의 실제 실행을 구분해 검증합니다.

## 구성 유닛

| 유닛 | 역할 |
| --- | --- |
| [checkRustProject](../unit/rust/checkRustProject.md) | 도구·입력과 Cargo 검사 결과를 기록합니다 |

## 흐름

1. 형상 판독은 타입::메서드 이름과 명시 수신자 타입·모듈 경로로 관계를 대조합니다.
2. 실제 Rust 품질 확인이 필요한 sync·audit은 사용자가 허용한 프로젝트에서 Cargo 검사를 명시 호출합니다.
3. 도구와 lockfile을 확인한 뒤 fmt·clippy·test를 순서대로 실행합니다.
4. 실패·미검증·입력 오류를 구분해 기록합니다. 형상 판독 결과와 합쳐도 각 증명 범위를 보존합니다.

## 관련 정책

| 정책 | 규칙 |
| --- | --- |
| [Rust 검사 범위](../policy/rust-verification.md) | POL-rust-01~06 |

## TC

| ID | 조건 | 동작 | 기대 결과 |
| --- | --- | --- | --- |
| FT-rust-native-01 | inherent impl·그룹 use·외부 mod | 선언·사용 대조 | 소유타입과 파일을 구별 |
| FT-rust-native-02 | 명시 수신자 타입과 불명 타입 | 기능 대조 | 알려진 관계만 확정, 나머지 미검증 |
| FT-rust-native-03 | Cargo fixture의 메서드·모듈·매크로 | 실행 검사 | 도구·세 명령·실제 결과 기록 |
| FT-rust-native-04 | 도구·lockfile 부재 또는 잘못된 경로 | 실행 검사 | incomplete 4 또는 오류 2 |
| FT-rust-native-05 | fmt·clippy·test 실패 | 실행 검사 | fail 1, 실패를 성공으로 바꾸지 않음 |
| FT-rust-native-06 | Cargo 통과와 형상 미검증 | 합산 보고 | 서로 다른 결과를 보존 |

[실행 기록](../../docs/verification/rust-extension.md)에 실제 도구와 형상 검사의 결과를 구분했습니다.
