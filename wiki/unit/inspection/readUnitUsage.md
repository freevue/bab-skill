---
name: readUnitUsage
type: unit
module: inspection
issues: [44]
code: [plugins/bab/ci/drift/usage.mjs]
---

# readUnitUsage

검사 입력을 판독하고 확인한 결과의 경계를 반환합니다.

## 시그니처

```javascript
export function readUnitUsage(path, text, units, usedNames)
```

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| path | string | 없음 | 기능 소스의 저장소 상대 경로입니다 |
| text | string | 없음 | 소스 원문입니다 |
| units | object[] | 없음 | 유닛 이름·페이지·코드 경로 목록입니다 |
| usedNames | Set | 없음 | 언어 판독기가 읽은 사용 이름입니다 |

| 반환 | 의미 |
| --- | --- |
| object | used는 사용을 확인한 유닛 페이지 이름의 Set이며 unverified는 경로를 확정하지 못한 이름 배열입니다. |

## 내부 로직

1. 같은 코드 파일의 사용 이름은 그 파일의 유닛으로 연결합니다.
2. JS·TS의 실제 named import 원문에서 원래 이름과 상대 소스 경로를 읽습니다. 확장자·index 파일과 JS 표기의 TS 원본을 대조합니다.
3. Rust 참조는 readRust의 references에서 읽습니다. crate·self·super·상대 모듈의 파일·mod.rs를 후보 경로로 만듭니다.
4. 알려진 이름의 사용을 소스 경로와 연결할 수 없으면 unverified에 기록합니다. 다른 파일의 같은 이름만으로 사용을 인정하지 않습니다.

## 사용법

```javascript
readUnitUsage(path, text, units, usedNames)
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [검사 입력 보정](../../feature/inspection-inputs.md) | 실제 입력과 예시·경로 미확정을 구별합니다 |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-readUnitUsage-01 | 지원하는 실제 입력 | 원래 의미와 판정 유지 |
| UT-readUnitUsage-02 | 가짜 예시 또는 관계 미확정 | 제외 또는 미검증 |
