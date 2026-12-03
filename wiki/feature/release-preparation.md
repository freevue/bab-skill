---
name: release-preparation
type: feature
issues: [46]
code: []
---

# 업데이트 후보 통합

여러 확정 변경을 하나의 후보에 연결하고 게시 전 검증 결과를 준비합니다.

## 구성 유닛

코드 유닛은 없습니다. [sync](../../plugins/bab/skills/sync/SKILL.md)·[audit](../../plugins/bab/skills/audit/SKILL.md)과 기존 Git·패키지 검사를 사용합니다.

## 흐름

1. 확정 이슈마다 wiki·TC·구현을 순서대로 반영합니다.
2. 기존 PR을 후보에 합치고 문서·코드 충돌을 해결합니다.
3. 전체 회귀·형상·문서·실제 스킬 수행을 같은 후보와 대조합니다.
4. 버전·릴리스 노트·패키지 내용과 배포 인계를 준비합니다.
5. 현재 후보의 CI를 확인하고 게시 전 남은 작업을 보고합니다.

## 관련 정책

| 정책 | 규칙 |
| --- | --- |
| [업데이트 후보 준비](../policy/release-preparation.md) | POL-release-01~05 |

## TC

| ID | 조건 | 동작 | 기대 결과 |
| --- | --- | --- | --- |
| FT-release-01 | 여러 PR의 문서 충돌 | 후보 통합 | 모든 합의 보존, 통합 형상 검사 |
| FT-release-02 | 없는 새 태그 | 후보 CI 준비 | 자체 CI는 로컬 workflow·이벤트 SHA, 소비 템플릿은 게시 후 사용 |
| FT-release-03 | 로컬·CI 통과와 미게시 | 결과 보고 | 게시·설치를 완료로 표시하지 않음 |
| FT-release-04 | 후보 패키지 | 추출·로더 확인 | manifest·스킬·참조 파일 일치 |
