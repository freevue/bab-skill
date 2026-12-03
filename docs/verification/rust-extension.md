# Rust 형상과 Cargo 검증 기록

[#47](https://github.com/freevue/bab-skill/issues/47)의 검증 기록입니다. 2026-12-04 사용자가 Cargo 검사와 확정 가능한 문법의 확장을 선택했습니다.
Node v24.22.3, macOS arm64에서 실행했습니다.

## 완료 기준과 관측

| 기준 | 실제 검증 | 결과 |
| --- | --- | --- |
| AC-RUST-01 | inherent impl 공개·비공개 메서드, self·&mut self, CLI 형상 일치와 반환 타입 변경 | 통과 |
| AC-RUST-02 | 그룹 import·별칭·외부 mod와 같은 이름의 다른 파일, 수신자 불명·generic·가림 | 알려진 경로만 연결, 불명 관계 미검증 |
| AC-RUST-03 | 기존 Rust 도구로 의존성 없는 fixture의 fmt·clippy·test | 세 명령 종료 0 |
| AC-RUST-04 | 가짜 도구의 각 검사 실패, 도구·lockfile 부재, 없는 프로젝트 | fail 1·incomplete 4·입력 오류 2 구분 |
| AC-RUST-05 | 매크로가 있는 같은 fixture의 형상 판독 | Cargo 성공과 별개로 unsupported-syntax·코드 4 유지 |

초기 반례 10개는 구현 전 9개 실패·1개 통과였습니다.
기존 trait·불명 호출·매크로 보호는 유지하고 단순 impl의 과거 미지원 TC는 trait impl로 바꿨습니다.
메서드 선언부를 본문에서 분리한 뒤 self를 읽는 반례를 추가해 수정했습니다.
소스의 함수·타입·별칭에 없는 수신자와 generic·로컬 변수로 가려진 이름은 확정하지 않습니다.

후속 독립 감사에서 for 바인딩이 바깥 수신자 타입으로 남는 반례를 발견했습니다. let·for의 가림과 복잡한 패턴·match·closure·중첩 함수 보호를 추가했습니다.
첫 확대 반례는 보정 전 12개 중 5개 실패했습니다. rustup 자동 설치를 막는 자식 환경의 반례도 포함합니다.
후속 감사의 borrowed·break closure 반례도 추가해 pipe 구간을 보수적으로 보호했습니다. 마지막 확대 반례 12개는 모두 통과했습니다.

## 실제 Cargo 실행

fixture의 [manifest](../../test/fixtures/rust-native/Cargo.toml), [lockfile](../../test/fixtures/rust-native/Cargo.lock), [진입 소스](../../test/fixtures/rust-native/src/lib.rs)와 [모듈](../../test/fixtures/rust-native/src/model.rs)을 보존했습니다.
최초 실행은 같은 내용의 무시되는 `.bab-test-update-20261204/native-rust`에서 수행했습니다.
의존성 없는 fixture의 lockfile만 `cargo generate-lockfile --offline`으로 미리 만들었습니다.
검사기는 lockfile을 만들거나 고치지 않습니다.

```bash
node plugins/bab/skills/audit/scripts/rust-check.mjs .bab-test-update-20261204/native-rust --json
```

| 도구·검사 | 실제 관측 |
| --- | --- |
| cargo | 1.100.1 |
| rustc | 1.100.1 |
| rustfmt | 1.11.0-stable |
| clippy | 0.1.100 |
| fmt | `--all -- --check`, 종료 0 |
| clippy | `--workspace --all-targets --locked --offline -- -D warnings`, 종료 0 |
| test | `--workspace --locked --offline`, 단위 1 통과·실패 0, doctest 0, 종료 0 |

[원본 결과](evidence/native-rust.json)에 전체 명령·도구 출력·종료 결과를 보존했습니다.
최종 재실행은 모든 자식에 RUSTUP_AUTO_INSTALL=0을 지정한 조건입니다.
Cargo는 이 fixture의 메서드·그룹 import·외부 모듈·매크로를 실제로 컴파일하고 실행했습니다.
기본 feature·현재 호스트의 관측이며 다른 target·feature·실제 소비 저장소의 성공으로 확대하지 않습니다.

## 경계

형상 검사에서 trait·generic impl·inline mod·매크로 확장과 불명 수신자 관계는 미검증입니다.
Cargo 성공은 wiki 일치나 실제 제품의 운영 인수를 증명하지 않습니다.
Cargo offline은 build script·테스트 실행의 격리나 네트워크 차단을 보증하지 않습니다.
구현은 [Cargo test](https://doc.rust-lang.org/cargo/commands/cargo-test.html), [Clippy](https://doc.rust-lang.org/cargo/commands/cargo-clippy.html), [rustfmt](https://github.com/rust-lang/rustfmt#running) 정본을 확인해 준비했습니다.
