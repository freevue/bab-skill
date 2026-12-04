---
name: checkRustProject
type: unit
module: rust
issues: [47]
code: [plugins/bab/skills/audit/scripts/rust-check.mjs]
---

# checkRustProject

Cargo 프로젝트의 도구·lockfile과 fmt·clippy·test 실행 결과를 반환합니다.

## 시그니처

```javascript
export function checkRustProject(root)
```

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| root | string | 없음 | Cargo.toml과 Cargo.lock이 있는 실행 대상 workspace 루트 |

| 반환 | 의미 |
| --- | --- |
| object | root는 절대 경로, status는 pass·fail·incomplete, tools와 checks는 명령·args·exitCode·stdout·stderr·error를 가진 배열, reason은 미검증 사유입니다 |

## 내부 로직

1. root가 디렉터리이고 Cargo.toml이 일반 파일인지 확인합니다. 아니면 예외를 발생시킵니다.
2. Cargo.lock이 없으면 incomplete와 이유를 반환하며 명령을 실행하지 않습니다.
3. 자식 환경에 RUSTUP_AUTO_INSTALL=0을 지정해 rustup의 자동 toolchain 설치를 막고 cargo·rustc·rustfmt·clippy 버전을 확인합니다. 실패하거나 실행할 수 없으면 incomplete입니다.
4. cargo fmt --all -- --check, cargo clippy --workspace --all-targets --locked --offline -- -D warnings, cargo test --workspace --locked --offline을 shell 없이 순서대로 실행합니다.
5. 실행 cwd는 root, 명령별 제한은 120초·출력 2MiB입니다. 실행 오류·타임아웃은 incomplete, 실제 0 아닌 종료는 fail이며 fail이 incomplete보다 우선합니다.
6. 모든 검사가 0이면 pass입니다. workspace의 기본 feature를 사용하며 임의 feature·target 조합을 실행했다고 주장하지 않습니다.

CLI는 root 하나와 선택 --json을 받습니다. pass 0, fail 1, 입력·예외 오류 2, incomplete 4로 종료합니다.
이 함수는 Cargo의 build script와 테스트를 실행할 수 있습니다. 읽기 전용 drift 검사에서 자동 호출하지 않습니다.

## 사용법

```bash
node plugins/bab/skills/audit/scripts/rust-check.mjs /path/to/project --json
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [Rust 실행 검증](../../feature/rust-verification.md) | 명시한 프로젝트의 실제 검사 결과를 기록합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-checkRustProject-01 | 정상 fixture·도구·lockfile | 세 검사 pass와 명령·버전 보존 |
| UT-checkRustProject-02 | 도구·lockfile 부재 | incomplete, 자동 설치·갱신 없음 |
| UT-checkRustProject-03 | 품질 실패·실행 오류 | fail 또는 incomplete, 실제 근거 보존 |
| UT-checkRustProject-04 | 없는 root·manifest | 예외와 CLI 2 |
