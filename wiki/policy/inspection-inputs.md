---
name: inspection-inputs
type: policy
issues: [44]
code: []
---

# 검사 입력의 판독

검사는 실제 코드·문서 본문을 예시·리터럴·주석과 구별하고 소스 위치가 같은 선언만 연결합니다.

## 규칙

| ID | 규칙 | 근거 |
| --- | --- | --- |
| POL-inspection-01 | 공개 문서는 종류·정규화한 코드 경로·이름으로 식별합니다. 다른 파일의 동명 문서로 누락을 덮지 않습니다 | #44 |
| POL-inspection-02 | JS·TS 문자열·템플릿·정규식 리터럴의 텍스트를 선언·호출로 세지 않습니다. 실제 선언의 문자열 타입·기본값과 import 경로 원문은 보존합니다 | #44 |
| POL-inspection-03 | Markdown 제목·TC·중요도·Wiki 경로에서 코드 울타리와 HTML 주석을 제외합니다. 백틱·물결 울타리 길이와 주석의 줄바꿈을 보존합니다 | #44 |
| POL-inspection-04 | 후보의 상태 라벨이 decided 하나가 아니면 큐에서 제외 사유를 표시합니다. 상한·마일스톤·차단된 진행 작업의 보호는 유지합니다 | #44 |
| POL-inspection-05 | Wiki 경로는 POSIX 정규화 후 wiki 내부의 Markdown이어야 합니다. 잘못된 후보는 제외하고 보호 중 경로를 해석할 수 없으면 오류로 중단합니다 | #44 |
| POL-inspection-06 | Rust 부정 연산·일반 필드 읽기를 매크로·메서드로 오인하지 않습니다. 매크로·메서드·간접 호출의 미검증은 유지합니다 | #44 |
| POL-inspection-07 | 기능의 사용 관계는 같은 파일 또는 확인할 수 있는 직접 import·모듈 경로로 연결합니다. 알려진 유닛과 관계를 확정할 수 없으면 unsupported-syntax로 미검증을 보고합니다 | #44 |
| POL-inspection-08 | 새 드리프트 이슈의 Type은 버그입니다. 기존 Type 드리프트와 drift 라벨은 이력 호환으로 읽고 임의 수정하지 않습니다 | #44 |

## 적용 기능

| 기능 | 적용 규칙 |
| --- | --- |
| [검사 입력 보정](../feature/inspection-inputs.md) | POL-inspection-01~08 |
