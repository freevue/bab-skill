# 업데이트 후보 독립 감사

## 현재 판정

최초 High 1건은 보정과 독립 반례 대조로 해결됐습니다. 현재 대조 범위의 미해결 High·Medium·Low는 0건입니다. 제품 소스는 수정하지 않았습니다.

최초 발견, 첫 보정에 남은 경계와 최종 보정의 근거를 아래에 보존했습니다. 최종 로컬 전체 회귀 기록은 243개 성공입니다. 실제 GitHub CI, 게시와 설치는 미검증입니다.

## 범위와 기준

`bab:audit`, 공통 검증 기준과 Rust 실행 검증 참조를 적용했습니다. Ponytail은 기존 근거를 재사용하고 필요한 반례만 추가하는 데 적용했습니다. 지정된 공용 `PONYTAIL_CONVENTIONS.md`는 파일이 없어 읽지 못했습니다.

| 구분 | 읽고 대조한 대상 |
| --- | --- |
| Rust 판독 | `plugins/bab/ci/drift/{rust,rust-parts,rust-items,syntax,usage}.mjs` |
| 호출 경로 | `plugins/bab/ci/drift/{detect,relations}.mjs` |
| 실제 실행기 | `plugins/bab/skills/audit/scripts/rust-check.mjs` |
| 테스트 | `test/rust-extension.test.mjs`, `test/package.test.mjs`, `test/helpers/drift-fixture.mjs` |
| CI·패키지 | `.github/workflows/bab*.yml`, `.github/workflows/test.yml`, setup의 배포 workflow, 두 plugin manifest |
| 명세 | Rust 정책·기능·readRust·syntaxFor·readUnitUsage·checkRustProject 유닛, 언어 지원 기능 |
| 릴리스 기준 | `wiki/policy/{repository-ci,release-preparation}.md`, `wiki/feature/release-preparation.md` |
| 입력과 이력 | `.bab-test-update-20261204/issue-47.md`, `decide46.md`, `start46.md`, 기존 검증 기록 |

최초 코드 확인의 HEAD는 `53f3bb27e7cee1d60a761290c451c02257312183`입니다. CI·manifest와 일부 안내에는 당시 미커밋 변경이 있었습니다. 마지막 확인의 HEAD는 `d19e82636fe266bbc42c0297d88068d16729c6d9`이며 Rust 보정은 `aff06f8`에 있습니다.

## 발견 사항

| 심각도 | 위치 | 근거 | 영향 | 필요한 조치 |
| --- | --- | --- | --- | --- |
| High, 해결 | 최초 `plugins/bab/ci/drift/rust-parts.mjs:73~98` | 수신자 타입은 함수 매개변수에서 만들고 `let`에서만 제거했습니다. `for value in others`가 기존 `value: &Counter`를 가려도 Counter 타입을 유지했습니다 | 실제 Other 메서드를 Counter 메서드로 확정했습니다. 잘못된 구성 유닛을 명세해도 구성 대조가 위반과 미검증을 내지 않았습니다 | 단순 가림의 기존 타입을 제거했습니다. 복잡한 패턴·pipe 구간은 미검증으로 보호합니다. 최종 독립 입력 8개와 CLI 8개에서 보호 결과를 확인했습니다 |

발견 시점의 Medium·Low는 0건입니다. 이는 지정 범위에서 별도 근거가 있는 문제를 추가로 확인하지 못했다는 뜻입니다.

### High 반례의 실제 결과

반례는 `.bab-test-update-20261204/audit-native/`에만 만들었습니다. 원본 JSON 세 개는 공개 검증 위치 `docs/verification/evidence/audit-native/`에 복사했습니다. `shadow.rs`의 `run(value: &Counter, others: &[Other])`는 반복문에서 같은 이름으로 Other 참조를 바인딩합니다.

`shadow.mjs`가 제품 판독기와 사용 관계 함수를 직접 호출했습니다. [최초 결과](evidence/audit-native/shadow-result.json)의 실제 관측은 다음과 같습니다.

```json
{"references":["Counter::get"],"featureError":null,"used":["unit/Counter::get.md"],"unverified":[]}
```

같은 스크립트는 Counter 유닛만 나열한 가상 기능을 `checkFeatureComposition`에 전달했습니다. 결과는 빈 배열이었습니다. Other 유닛을 빠뜨린 의미 오류를 이 함수가 받아들이는 경로를 확인했습니다.

`runner.rs`를 기존 rustc로 컴파일하고 실행했습니다. `run(&Counter, &[Other])`는 2를 반환했고 assertion이 통과했습니다. 컴파일에는 원래 Counter 매개변수가 쓰이지 않는다는 경고 1개가 있었습니다. 이 실행을 clippy나 Cargo 전체 검사 통과로 보고하지 않습니다.

```bash
node .bab-test-update-20261204/audit-native/shadow.mjs
rustc .bab-test-update-20261204/audit-native/runner.rs -o .bab-test-update-20261204/audit-native/runner
.bab-test-update-20261204/audit-native/runner
```

세 명령의 종료 코드는 0이었습니다. 네이티브 실행 출력은 `native-result=2`였습니다. 형상 반례의 마지막 시각 관측은 `2026-12-03T23:49:14Z`입니다.

`test/rust-extension.test.mjs:45~51`은 `let` 가림과 generic 가림을 검사합니다. 반복문 바인딩은 포함하지 않습니다. `wiki/policy/rust-verification.md`의 POL-rust-02와 언어 지원 기능의 가림 미검증 계약이 이번 근거입니다.

## Rust 실행 기록의 재사용

기존 전체 테스트와 Cargo 세 명령은 재실행하지 않았습니다. 기존 원본 기록을 읽고 현재 파일 및 실제 범위와 대조했습니다.

| 기록 | 관측한 실행 | 재사용과 한계 |
| --- | --- | --- |
| `docs/verification/evidence/native-rust.json` | cargo·rustc·fmt·clippy 버전, fmt·clippy·test 종료 0, 단위 1개 성공 | 최종 갱신된 fixture 실행 근거를 재사용합니다. 기본 feature·현재 호스트만 포함합니다 |
| `.bab-test-update-20261204/rust-final.log` | 22개 성공, 실패·건너뜀 0 | Rust 관련 회귀의 실행 범위를 확인했습니다. 가짜 도구의 Cargo 옵션·실패 분기 검사와 실제 CLI 형상 검사를 구분합니다 |
| `.bab-test-update-20261204/all-tests.log` | 243개 중 242개 성공, 1개 실패 | 전체 통과 근거로 재사용하지 않습니다. 실패한 FT-drift-language-10은 rust-final.log에서 후속 성공합니다 |
| `.bab-test-update-20261204/all-tests-final.log` | 243개 성공, 실패·취소·건너뜀 0 | 최종 전체 회귀 결과로 재사용합니다. Rust 확대 반례와 자체 CI·배포 버전 테스트의 포함도 확인했습니다 |
| `.bab-test-update-20261204/package-green.log` | 패키지·setup 관련 10개 성공 | 해당 실행 이력으로 참조합니다. 실제 GitHub CI 실행이나 배포 증거로 사용하지 않습니다 |
| `47-drift.json`, `final-drift.json` | 71페이지, 위반·미검증 0, pass | 저장된 과거 형상 결과입니다. 현재 추가 문서까지 포함한 최신 전체 검사 성공으로 확대하지 않습니다 |

`test/fixtures/rust-native`의 manifest·lockfile·두 소스를 기존 실행 위치의 파일과 바이트 단위로 대조했습니다. 네 파일이 모두 같았습니다. 현재 rustc는 기록과 같은 `1.100.1`이며 Node는 `v24.22.3`입니다.

Cargo JSON에는 입력 해시와 실행 시각이 없습니다. 현재 fixture의 내용 일치는 확인했으며 갱신된 원본과 실행 조건 문서를 함께 대조했습니다. 이 기록을 fixture 밖 제품이나 추가 feature·target의 성공으로 확대하지 않습니다.

## CI와 버전 준비

두 manifest의 버전은 `3.1.0`으로 같습니다. 배포용 setup workflow의 재사용 workflow 태그와 `bab-ref`도 `v3.1.0`입니다. 자체 workflow는 로컬 `./.github/workflows/bab-guard.yml`과 이벤트 `github.sha`를 사용합니다.

로컬 재사용 workflow는 호출자와 같은 커밋에서 선택됩니다. 이 의미는 [GitHub의 재사용 workflow 정본](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows#calling-a-reusable-workflow)과 대조했습니다.

쓰기 작업인 issue-gate는 PR head SHA를 직접 입력받지 않습니다. `pull_request_target`은 기본 브랜치 문맥에서 실행된다는 [GitHub 이벤트 정본](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request_target)과 대조했습니다. 정적 코드 확인에서는 PR head 실행으로 권한을 넓히는 변경을 찾지 못했습니다.

PR 형상 작업의 권한은 contents:read이며 issue-gate의 checkout은 credentials를 보존하지 않습니다. 실제 GitHub 이벤트와 토큰 권한의 실행 결과는 확인하지 않았습니다. 템플릿의 버전 일치가 태그 존재나 설치 성공을 증명하지는 않습니다.

## 커버리지와 미검증

지정된 소스·테스트·CI·manifest와 직접 관련 명세는 읽고 의미를 대조했습니다. 추가로 가림 반례의 Rust 네이티브 실행, 문법 8개의 직접 판독·CLI 실행과 가짜 도구의 환경 전달 검사를 수행했습니다. 전체 회귀, GitHub CI, 실제 소비 저장소, 다른 Rust target·feature와 운영 인수는 실행하지 않았습니다.

원격 이슈·PR의 최신 상태와 확정 내용 기준선은 조회하지 않았습니다. 로컬 이슈 자료만 사용했으므로 원격 합의와 현재 확정 상태는 미검증입니다. 태그·릴리스 게시·사용자 설치·배포와 외부 쓰기는 수행하지 않았습니다.

## 첫 보정의 독립 대조

`rust-parts.mjs`는 let·for의 단순 바인딩을 읽을 때 이전 수신자 타입을 제거합니다. 복잡한 let 패턴, match와 중첩 함수에는 기능 관계 오류를 남깁니다. 최초 `for` 반례는 잘못된 Counter 참조가 사라졌고 미검증 상태가 됐습니다.

`.bab-test-update-20261204/audit-native/recheck.mjs`로 8개 문법을 직접 대조했습니다. 첫 보정에서는 for·if-let·match·일반 closure·중첩 함수·tuple let의 6개에 featureError가 있었습니다. [최종 직접 판독 결과](evidence/audit-native/recheck-result.json)는 최종 보정 뒤 같은 입력으로 다시 생성한 결과입니다.

첫 보정에서는 다음 2개 closure에 featureError가 없고 Counter::get을 계속 참조했습니다. closure 판정이 `|` 직전 토큰의 목록에 의존했기 때문입니다. 이 결과를 구현 담당자에게 전달해 추가 보정을 요청했습니다.

```rust
let call = &|value: &Other| value.get();
let call = loop { break |value: &Other| value.get(); };
```

`rust-check.mjs:8`의 모든 자식 실행은 이제 `RUSTUP_AUTO_INSTALL=0`을 전달합니다. 독립 가짜 도구 fixture에서는 부모 값을 1로 설정했습니다. 네 도구 확인과 세 검사 모두 자식 값 0을 출력했습니다. 이 7개 호출의 원본 출력과 종료 코드는 같은 recheck 결과에 있습니다.

이 가짜 도구 검사는 자동 설치 차단 값의 전달을 증명합니다. 실제 rustup의 설치 시도나 Cargo 검사 성공을 증명하지는 않습니다. 구현 담당자의 [갱신된 Cargo 원본](evidence/native-rust.json)에서 세 명령 종료 0을 별도로 확인했습니다.

`audit-red.log`는 확대 테스트 12개 중 5개 실패를 기록합니다. `audit-green.log`는 같은 테스트 파일의 12개 성공을 기록합니다. 후속 독립 반례 2개가 그 성공에 포함되지 않았으므로 그 로그만으로 High를 해소하지 않았습니다.

## 최종 보정의 독립 대조

직전 토큰을 열거하던 closure 감지는 제거됐습니다. 인접하지 않은 pipe 두 개가 있는 구간은 기능 관계를 미검증으로 보호합니다. 같은 8개 문법을 다시 판독한 결과 모두 featureError가 있었습니다.

`audit-native/cli-recheck.mjs`는 같은 입력마다 소형 wiki·소스 fixture를 만들어 실제 drift CLI를 실행했습니다. 8개 모두 종료 코드 4, status incomplete와 unsupported-syntax를 반환했습니다. 실제 위반은 0건이며 기능 페이지 하나가 미검증이었습니다. [CLI 원본 결과](evidence/audit-native/cli-recheck-result.json)를 보존했습니다.

CLI fixture의 최초 작성에는 필수 섹션과 공개 선언 자료가 빠져 종료 코드 1이었습니다. fixture의 명세를 보완한 뒤 위 결과를 얻었습니다. 이 준비 오류를 제품 실패나 최종 보호 결과로 사용하지 않았습니다.

최종 회귀의 `closure-red.log`는 12개 중 borrowed closure 반례 1개 실패를 기록합니다. `closure-green.log`는 확대된 같은 파일의 12개 성공을 기록합니다. 독립 CLI 결과와 함께 최초 High를 해결한 근거로 사용했습니다.

비어 있지 않은 pipe 연산도 보수적으로 미검증이 될 수 있습니다. 이 한계는 `wiki/unit/drift/readRust.md`와 Rust 검증 참조에 공개돼 있습니다. 이 제한을 잘못된 확정이나 전체 Rust 문법 지원으로 표현하지 않습니다.

| 최종 확인 입력 | 관측한 SHA-256 |
| --- | --- |
| `plugins/bab/ci/drift/rust-parts.mjs` | `2b0ffcea616c0cd2c9f601318919440a3463a01649a933612bbc1d466da4f6aa` |
| `plugins/bab/skills/audit/scripts/rust-check.mjs` | `46d2c0458669fe0f6dd0893b9a0ea57dbdc9d1754b14215032b3cbbfb86f2d46` |
| `test/rust-extension.test.mjs` | `05e27db134ef0daaf6417168508dbaa5c1182c85b7cf3ba045c81b95ab81fdc4` |

최종 직접 반례 실행 뒤 rust-parts의 shortcut 주석 문구가 바뀌었습니다. 실행 로직은 같음을 읽어서 확인했으며 위 표에는 마지막 파일 해시를 적었습니다. 이번 감사의 보고서 문장 검사는 위반 없음입니다.
