# Rust 형상과 실제 실행

Rust 변경은 wiki 형상 대조와 실제 도구 검증을 구분합니다.
명세의 선언·매개변수·반환·필드·확정 가능한 사용 관계는 drift 검사로 확인합니다.
trait·매크로 확장·수신자 타입 추론·복잡한 바인딩·비어 있지 않은 pipe 구간·사용자 지정 모듈 배치의 미검증을 Cargo 성공으로 없애지 않습니다.

실제 컴파일·경고·동작 확인이 필요하면 허용된 프로젝트 루트와 기존 toolchain·feature·target 정책을 먼저 확인합니다.
이미 유효한 같은 입력·환경의 Cargo 기록이 있으면 재사용합니다.
아래 기본 검사가 프로젝트 정책에 맞으면 명시적으로 실행합니다.

```bash
node <bab 플러그인>/skills/audit/scripts/rust-check.mjs <Cargo workspace 루트> --json
```

이 실행은 Cargo.toml·Cargo.lock과 기존 cargo·rustc·rustfmt·clippy를 요구합니다.
fmt --check, workspace·all-targets clippy -D warnings, workspace test를 순서대로 실행합니다.
clippy·test는 locked·offline이며 기본 feature를 사용합니다. 추가 target·feature 조합을 검사했다고 보고하지 않습니다.
프로젝트의 다른 feature·target 정책이 필요하면 그 명령과 근거를 별도로 기록합니다.

도구·lockfile이 없으면 incomplete 4이며 자식에 RUSTUP_AUTO_INSTALL=0을 지정해 rustup의 자동 설치를 막고 의존성 다운로드·lockfile 갱신을 하지 않습니다.
실제 검사 실패는 1, 입력·실행 준비 오류는 2, 성공은 0입니다. 명령 실행 오류·타임아웃은 미검증입니다.
도구 버전·전체 명령·종료 코드·현재 입력·환경과 실제 결과를 인수 근거에 연결합니다.

Cargo는 build script·절차 매크로와 테스트를 실행할 수 있습니다. offline은 의존성 해석의 네트워크 사용을 제한하며 실행 코드의 격리를 보증하지 않습니다.
외부·운영 자원 접근을 허용하는 명령으로 해석하지 않습니다. 실행 대상과 허용 범위는 기존 사용자 요청을 따릅니다.

명령의 근거는 [Cargo test](https://doc.rust-lang.org/cargo/commands/cargo-test.html), [Clippy](https://doc.rust-lang.org/cargo/commands/cargo-clippy.html), [rustfmt](https://github.com/rust-lang/rustfmt#running) 정본입니다. rustup 자동 설치 제어는 [환경 변수 정본](https://rust-lang.github.io/rustup/environment-variables.html)을 따릅니다.
