---
name: index
type: index
---

# Wiki Index

정책·기능·유닛·타입은 코드가 따라야 하는 명세입니다. 참고 문서는 조사·정보의 근거를 기록합니다.

## 정책

- [Rust 검사 범위](policy/rust-verification.md)

- [설계 판단의 근거](policy/design-decisions.md)

- [운영 인계](policy/operational-handoff.md)

- [스킬 판단 평가](policy/skill-evaluation.md)

- [독립 인수와 반례](policy/independent-acceptance.md)

- [업데이트 후보 준비](policy/release-preparation.md)

- [확정 스펙의 내용 기준선](policy/spec-baselines.md)

- [위험별 완료 기준](policy/risk-based-acceptance.md)

- [검사 입력의 판독](policy/inspection-inputs.md)

| 페이지 | 설명 |
| --- | --- |
| [검증 범위](policy/verification-scope.md) | 핫픽스 검증 선택·전체 확대·결과 재사용 |
| [저장소 CI 검사](policy/repository-ci.md) | 회귀 테스트 범위와 workflow 버전 참조 |
| [시각화](policy/visualization.md) | 관점 선택, 근거 표시와 검증 한계 |
| [저장소 연결](policy/repository-links.md) | 저장소별 담당 영역, 공개 계약과 외부 이슈 관계 |
| [마일스톤](policy/milestones.md) | 선택형 도입과 사람 검토 경계 |
| [한글 스펙과 명세의 작성](policy/document-writing.md) | 한국어 작성 규칙의 적용과 검증 범위 |

| [언어별 형상 검사](policy/drift-language-support.md) | 언어 판정·미검증·종료·이슈 보존 |

## 기능

- [Rust 실행 검증](feature/rust-verification.md)

- [설계 결정 기록](feature/design-decision-recording.md)

- [운영 확인과 복구 인계](feature/operational-handoff.md)

- [스킬 판단의 반복 비교](feature/skill-evaluation.md)

- [독립 인수 사례 검토](feature/independent-acceptance.md)

- [업데이트 후보 통합](feature/release-preparation.md)

- [스펙 기준선 검사](feature/spec-baseline-check.md)

- [위험별 완료 기준 작성](feature/risk-based-acceptance.md)

- [검사 입력 보정](feature/inspection-inputs.md)

| 페이지 | 설명 |
| --- | --- |
| [핫픽스 검증](feature/hotfix-verification.md) | hotfix 진입과 sync·audit의 실행 근거 공유 |
| [시각화 작성과 대조](feature/visualization.md) | wiki·spec·audit의 그림 작성과 검증 근거 대조 |
| [이슈 라벨 동기화](feature/issue-label-sync.md) | 중요도 라벨 반영과 닫힌 이슈의 상태 라벨 제거 |
| [저장소 연결](feature/repository-links.md) | 독립 link, setup 재사용과 spec의 외부 계약 선택 |
| [마일스톤 관리](feature/milestones.md) | 기존 스펙 정리와 현재 묶음의 작업 선택 |
| [PR 문서 품질 리포트](feature/document-quality-report.md) | 새 문장 규칙 위반의 보고 전용 비교 |

| [언어별 드리프트 검사](feature/drift-language-support.md) | 지원 범위·CLI·CI·감시 |

## 유닛

- [checkRustProject](unit/rust/checkRustProject.md)

- [readSpecSections](unit/baseline/readSpecSections.md)
- [createSpecBaseline](unit/baseline/createSpecBaseline.md)
- [inspectSpecBaseline](unit/baseline/inspectSpecBaseline.md)
- [loadBaselinePolicy](unit/baseline/loadBaselinePolicy.md)
- [readBaselineIssue](unit/baseline/readBaselineIssue.md)

- [maskMarkdownExamples](unit/inspection/maskMarkdownExamples.md)
- [readUnitUsage](unit/inspection/readUnitUsage.md)

| 페이지 | 설명 |
| --- | --- |
| [parsePriority](unit/issue/parsePriority.md) | 이슈 본문에서 중요도 읽기 |
| [planLabelChanges](unit/issue/planLabelChanges.md) | 추가·제거할 이슈 라벨 계산 |
| [inspectLinks](unit/link/inspectLinks.md) | 연결 목록과 지정한 외부 계약 섹션 읽기 |
| [readMilestoneConfig](unit/milestone/readMilestoneConfig.md) | 선택형 마일스톤 설정 검사 |
| [inspectMilestones](unit/milestone/inspectMilestones.md) | 현재 원격 마일스톤 읽기 |
| [pickNext](unit/sync/pickNext.md) | 현재 범위의 다음 확정 이슈 선택 |
| [listIssues](unit/sync/listIssues.md) | 큰 이슈 응답의 스트림 읽기와 전체 성공 확인 |
| [readWikiPaths](unit/sync/readWikiPaths.md) | 이슈의 wiki 경로 수집 |
| [priorityRank](unit/sync/priorityRank.md) | 중요도 정렬 순위 |
| [parseArgs](unit/sync/parseArgs.md) | 큐 CLI 옵션 읽기 |
| [diffProse](unit/prose/diffProse.md) | 기준·PR 문장 규칙 위반 비교 |

| [inspectLanguage](unit/drift/inspectLanguage.md) | 언어별 검사와 보고 계약 |
| [makeReport](unit/drift/makeReport.md) | 언어별 검사와 보고 계약 |
| [protectedTargets](unit/drift/protectedTargets.md) | 언어별 검사와 보고 계약 |
| [readReport](unit/drift/readReport.md) | 언어별 검사와 보고 계약 |
| [sourceReader](unit/drift/sourceReader.md) | 언어별 검사와 보고 계약 |
| [collectDrift](unit/drift/collectDrift.md) | 언어별 검사와 보고 계약 |
| [checkShape](unit/drift/checkShape.md) | 언어별 검사와 보고 계약 |
| [checkUndocumentedExports](unit/drift/checkUndocumentedExports.md) | 언어별 검사와 보고 계약 |
| [detectDrift](unit/drift/detectDrift.md) | 언어별 검사와 보고 계약 |
| [compareRows](unit/drift/compareRows.md) | 언어별 검사와 보고 계약 |
| [findPlaceholders](unit/drift/findPlaceholders.md) | 언어별 검사와 보고 계약 |
| [checkCompleteness](unit/drift/checkCompleteness.md) | 언어별 검사와 보고 계약 |
| [diffDrift](unit/drift/diffDrift.md) | 언어별 검사와 보고 계약 |
| [formatDiff](unit/drift/formatDiff.md) | 언어별 검사와 보고 계약 |
| [buildBody](unit/drift/buildBody.md) | 언어별 검사와 보고 계약 |
| [planActions](unit/drift/planActions.md) | 언어별 검사와 보고 계약 |
| [applyAction](unit/drift/applyAction.md) | 언어별 검사와 보고 계약 |

- [tokenizeRust](unit/drift/tokenizeRust.md)
- [readRust](unit/drift/readRust.md)
- [syntaxFor](unit/drift/syntaxFor.md)


## 타입

| 페이지 | 설명 |
| --- | --- |

## 참고

| 페이지 | 설명 |
| --- | --- |

- 2026-11-21: #24 Rust fn·struct 검사와 문서 기반 기능의 code 보정 명세를 확정했습니다.
