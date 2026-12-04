---
name: readUnitUsage
type: unit
module: inspection
issues: [44]
code: [plugins/bab/ci/drift/usage.mjs]
---

# readUnitUsage

이름이 같은 유닛을 소스 파일 경로로 구별하고 경로 미확정을 반환합니다.

## 시그니처

```javascript
export function readUnitUsage(path, text, units, usedNames)
```

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| path | string | 없음 | 기능 소스의 저장소 상대 경로입니다 |
| text | string | 없음 | 소스 원문입니다 |
| units | object[] | 없음 | 각 원소는 name(위키 상대 페이지 경로), frontmatter.name(선언 이름), frontmatter.code(소스 경로 배열 또는 문자열)를 갖습니다 |
| usedNames | Set<string> | 없음 | 언어 판독기가 읽은 사용 이름입니다 |

| 반환 | 의미 |
| --- | --- |
| object | used는 사용을 확인한 유닛 페이지 이름의 Set<string>이며 unverified는 경로를 확정하지 못한 이름의 string[]입니다. 입력은 변경하지 않습니다. |

## 내부 로직

1. code 경로를 POSIX 방식으로 정규화합니다. 같은 코드 파일의 사용 이름은 그 파일의 유닛으로 연결합니다. Rust는 실제 bare 호출도 있어야 합니다.
2. JS·TS의 실제 named import 원문에서 원래 이름과 상대 소스 경로를 읽습니다. 확장자·index 파일과 JS 표기의 TS 원본을 대조합니다.
3. Rust 메서드는 소유타입::메서드 이름이며 참조 경로에서 마지막 두 이름을 소스 선언으로 대조합니다. Rust 참조는 readRust의 references에서 읽습니다. src/lib.rs·src/main.rs를 crate 루트로 가정합니다. src/foo.rs는 foo 모듈이며 src/foo/mod.rs도 같은 모듈입니다. self는 현재 모듈, super는 부모 모듈, crate는 루트로 옮긴 뒤 나머지 경로의 .rs·mod.rs를 대조합니다. src 밖, 루트 밖 super, 외부 crate·재export 경로는 확정하지 않습니다.
4. 알려진 이름의 사용을 소스 경로와 연결할 수 없으면 unverified에 기록합니다. 같은 이름의 다른 유닛이 실제로 확인됐으면 그 이름을 unverified에서 제외합니다. 다른 파일의 같은 이름만으로 사용을 인정하지 않습니다.

## 사용법

```javascript
readUnitUsage(path, text, units, usedNames)
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [언어별 드리프트 검사](../../feature/drift-language-support.md) | 경로가 미확정인 기능을 미검증으로 분류합니다 |
| [검사 입력 보정](../../feature/inspection-inputs.md) | 실제 입력과 예시·경로 미확정을 구별합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-readUnitUsage-01 | 다른 파일의 동명 JS named import와 별칭 | import 원본 파일의 유닛만 used |
| UT-readUnitUsage-02 | Rust crate::other::parse와 use 별칭 | src/other.rs의 parse만 used |
| UT-readUnitUsage-03 | Rust self·super·crate 호출 | 현재·부모·루트 유닛을 구별 |
| UT-readUnitUsage-04 | external::parse 호출 | used는 빈 Set, unverified는 parse |
