---
name: readWikiPaths
type: unit
module: sync
issues: [30, 44]
code: [plugins/bab/skills/sync/scripts/queue-next.mjs]
---

# readWikiPaths

이슈의 Wiki 섹션에서 작업 경로를 수집합니다.

## 시그니처

```javascript
export function readWikiPaths(body)
```

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| body | string 또는 null 또는 undefined | 없음 | 이슈 본문 |

| 반환 | 의미 |
| --- | --- |
| string[] | Wiki 섹션의 wiki 경로 배열. 해당 섹션이 없으면 빈 배열 |

JavaScript의 타입은 표의 계약입니다. 선언의 정적 타입 비교는 미검증입니다.

## 내부 로직

1. maskMarkdownExamples로 예시·주석을 제외한 뒤 1~3단계 Wiki 또는 관련 wiki 제목을 대소문자 구분 없이 찾습니다.
2. 다음 1~3단계 제목 전까지 읽고 HTML 주석을 제거합니다.
3. wiki 경로의 앵커를 제외하고 POSIX 정규화·중복 제거를 수행합니다. wiki 밖·역슬래시·Markdown 아닌 경로는 오류입니다.

절대 경로·URL·상위 경로 접두사에 포함된 wiki/는 저장소 상대 경로로 읽지 않고 오류를 반환합니다.

## 사용법

```javascript
import { readWikiPaths } from './plugins/bab/skills/sync/scripts/queue-next.mjs'
const result = readWikiPaths('# Wiki\nwiki/feature/settings.md')
```

## 사용처

| 위치 | 용도 |
| --- | --- |
| [마일스톤 관리](../../feature/milestones.md) | 이슈의 Wiki 섹션에서 작업 경로를 수집합니다. |

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-readWikiPaths-01 | Wiki 경로, HTML 주석과 다음 섹션 | Wiki의 실제 경로만 반환 |
| UT-readWikiPaths-02 | 옛 제목 또는 본문 없음 | 옛 제목 경로 또는 빈 배열 |

코드·주석 속 예시는 판독하지 않습니다. 보호 중 경로가 잘못됐으면 오류로 중단해 보호를 생략하지 않습니다.
