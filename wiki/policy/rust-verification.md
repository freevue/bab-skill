---
name: rust-verification
type: policy
issues: [47]
code: []
---

# Rust 검사 범위

형상 판독과 Rust 도구의 실제 실행을 구분해 검증합니다.

## 규칙

| ID | 규칙 | 근거 |
| --- | --- | --- |
| POL-rust-01 | 외부 mod 선언·그룹 use·비제네릭 inherent impl의 공개 메서드는 형상을 대조합니다. 이름은 소유타입::메서드로 구별합니다 | #47 |
| POL-rust-02 | 함수 매개변수의 명시 타입과 직접 모듈 경로로 확정할 수 있는 메서드 호출만 연결합니다. 타입 불명·trait·매크로 확장은 미검증입니다 | #47 |
| POL-rust-03 | Cargo 검증은 명시 호출로만 실행합니다. 도구 버전·workspace 기본 feature·lockfile·offline·명령·종료 결과를 기록합니다 | #47 |
| POL-rust-04 | Cargo 도구·구성요소·lockfile이 없으면 미검증입니다. 자동 설치·lockfile 갱신·의존성 다운로드를 하지 않습니다 | #47 |
| POL-rust-05 | fmt·clippy·test의 실제 실패는 실패이며 입력 오류와 구분합니다. 경고도 clippy의 합의한 기본 기준에서는 실패입니다 | #47 |
| POL-rust-06 | Cargo 성공으로 wiki 형상 미검증을 해소하거나 운영 인수를 완료 처리하지 않습니다. offline은 build script·테스트의 격리나 네트워크 차단을 보증하지 않습니다 | #47 |

## 적용 기능

| 기능 | 적용 규칙 |
| --- | --- |
| [Rust 실행 검증](../feature/rust-verification.md) | POL-rust-01~06 |
