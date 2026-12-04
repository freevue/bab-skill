# bab detailed guide

[English](guide.md) · [한국어](guide.ko.md)

A spec records an agreed change.
This guide explains how to turn that spec into wiki contracts, then match the code to those contracts.
For your first task, start with the [quick start](../README.md#quick-start).

[Optional configuration](#optional-configuration) · [Updates](#plugin-and-ci-updates) · [Milestones](#milestones) · [Repository links](#repository-links) · [Visualization](#visualization) · [Skill index (Korean)](workflow.md#스킬-목록)

[Installation and updates](#installation-and-updates) · [Spec example](#spec-example) · [Wiki structure](#wiki-structure) · [Code conventions](#code-conventions)

[CI guards](#ci-guards) · [Drift monitoring](#drift-monitoring) · [Spec queue](#spec-queue) · [Limits](#current-limits) · [Change history](#change-history)

## Installation and updates

Choose Claude Code or Codex in the [installation instructions](../README.md#install).
Both marketplaces use the same `plugins/bab/` directory.

<a id="선택-설정"></a>

### Optional configuration

For Codex, setup adds instructions to `AGENTS.md`. For Claude Code, setup uses the existing instruction file.
If you do not specify a file for Claude Code, setup selects an existing `CLAUDE.md`, then an existing `AGENTS.md`.
If neither file exists, setup creates `CLAUDE.md`.
When you use both agents, point both files to the same project rules.
Setup does not create code conventions or `GEMINI.md`.

Setup installs GitHub labels within the scope of your request.
If you omit labels or cannot establish remote write access, use `--skip-labels`.
To link repositories, name them in your setup request or use [bab link](#repository-links) separately.
To group existing specs by goal, use [bab milestone](#milestones). Regular setup does not enable milestone management.

Husky manages Git hooks that run commands before commits and pushes.
The agent asks about installation when the repository has a root `package.json`, no Husky installation, and no conflicting Git hooks.
If Husky is already installed, the agent keeps its hooks.
If you approve installation, the agent connects suitable existing commands. If no command exists, the agent asks what to run.
The agent preserves the existing `prepare` script and Git hooks.
Read the [Husky procedure (Korean)](../plugins/bab/skills/setup/SKILL.md#선택-사항-husky-git-훅) for the conditions.

If you run `setup.mjs` directly, it does not ask about Husky or install packages.
The calling agent also handles repository links separately.

<a id="플러그인과-ci-업데이트"></a>

### Plugin and CI updates

Use the pinned v3.0.0 tag and workflow examples below after the tag is published.

For Claude Code, find the installation scope, then update within that scope. This example uses the `user` scope.
If your installation uses `project` or `local`, run the update in that project with the same scope.

```bash
claude plugin list --json
claude plugin marketplace update bab-skill
claude plugin update bab@bab-skill --scope user
```

For Codex, upgrade the marketplace and add the plugin again. Open a new chat after the update.

```bash
codex plugin marketplace upgrade bab-skill
codex plugin add bab@bab-skill
```

If you pinned the marketplace to an older tag, update that tag too.
For Claude Code, use the existing installation scope with `--scope`.

```bash
claude plugin marketplace add 'freevue/bab-skill#v3.0.0' --scope local
claude plugin update bab@bab-skill --scope local
```

```bash
codex plugin marketplace remove bab-skill
codex plugin marketplace add freevue/bab-skill --ref v3.0.0
codex plugin add bab@bab-skill
```

Update the plugin and GitHub Actions separately.
After the tag is published, set both `uses` and `bab-ref` to `v3.0.0` in the target repository's `.github/workflows/bab.yml`.
When you update from an older version, compare the events and permissions with the [installation template](../plugins/bab/skills/setup/assets/workflows/bab.yml).

Setup preserves existing instructions and templates.
From your local bab checkout, run this command to see the differences. Replace `/대상/저장소` with the target repository path.

```bash
node plugins/bab/skills/setup/scripts/setup.mjs /대상/저장소 --instructions AGENTS.md --skip-labels --dry-run
```

The result lists the plugin version, differences in existing files and instructions, and the CI versions in `uses` and `bab-ref`.
Read the differences, then apply the changes that you need.

### Compatibility and versions

v3.1.0 is an unpublished candidate with additional features and inspection fixes. Read the [release preparation](releases/v3.1.0.md) for scope, checks, update steps, and recovery. Existing skill names, statuses, wiki types, and existing inspection status codes remain unchanged.

v3.0.0 removes `bab:simple-english`. Korean specs and wiki pages use the [Korean writing rules](../plugins/bab/skills/wiki/references/writing-rules.md).
Callers of the removed skill must use the Korean documentation workflow. Read the [v3.0.0 release notes](releases/v3.0.0.md) for the changes and verification scope.
Milestone management, Rust inspection, drift status codes, and JSON contracts keep the v2.1.0 behavior.

Skill names, issue status labels, wiki document types and required sections, and inspection status codes are public contracts.
An incompatible change to these contracts requires a major version increase.
The [change history](#change-history) summarizes each version.
Read the [GitHub releases](https://github.com/freevue/bab-skill/releases) for release verification results and update steps.

### Install a local checkout for development

Run these commands from the bab repository root.

```bash
claude plugin marketplace add "$PWD"
claude plugin install bab@bab-skill
```

```bash
codex plugin marketplace add "$PWD"
codex plugin add bab@bab-skill
```

### Uninstall

```bash
claude plugin uninstall bab@bab-skill
```

```bash
codex plugin remove bab@bab-skill
```

<a id="마일스톤"></a>

## Milestones

A milestone groups specs into a goal for joint review.
`bab:milestone` sets up this management by organizing existing specs.
It is available in v2.1.0 and absent from v2.0.1.

### Organize existing specs and adopt milestones

```text
Use bab:milestone to group existing specs by goal and enable milestone management in this project.
Group functionality and design for joint review.
List the included specs and acceptance criteria for each goal. Show the current milestone.
```

1. The agent reads existing open specs, their states and dependencies, and existing milestones.
2. It defines goals, scope, and acceptance criteria for joint review. It asks only about missing decisions.
3. Within the approved scope, it updates GitHub milestones and membership, then selects the current goal.

The skill preserves existing membership and closed issue history.
Functionality and design for the same screen can share a goal. A repeat run reuses existing groups and applies only necessary changes.
Milestone setup does not start implementation or decide specs. Regular bab setup does not enable milestone management automatically.

### Project configuration

GitHub milestones hold goals, scope, acceptance criteria, and issue membership.
`.bab/milestones.json` records only the repository and current number. It does not copy the issue membership list.

```json
{
  "version": 1,
  "repository": "example/app",
  "current": 2
}
```

`current` is the current GitHub milestone number. Use null until a goal is selected.
Milestone membership and the current selection are separate. You can assign a spec to another milestone.
`bab:sync next` selects work only from the current milestone.
Without the file, the existing workflow continues.
Read the [shared protocol (Korean)](../plugins/bab/skills/milestone/references/protocol.md) for the file format and reader.

### Work after adoption

| Skill | Behavior |
| --- | --- |
| `bab:spec` | Assign a matching milestone, or leave an unassigned candidate when none fits. Keep the existing decision procedure. |
| `bab:sync` | Process one decided issue in the current milestone. Explicit issue numbers use the same scope. |
| `bab:issues` | Show states and priorities for the current milestone, other milestones, and unassigned issues. |

```text
Use bab:spec to register a spec for saving the new setting. Make sure that it fits the current milestone goal.
```

```text
Use bab:sync next to process one decided issue in the current milestone.
```

```text
Use bab:issues to show progress by milestone and list unassigned specs.
```

Priority applies within the current milestone. Work in other milestones still counts toward the repository limit and wiki path protection.

### Waiting and result review

| State | Behavior |
| --- | --- |
| No configuration | Use the existing queue and issue overview. |
| current is null | Management stays enabled. Work selection waits until a current goal is selected. |
| Current goal is closed or has no eligible decided issue | Report the reason and do not advance to another milestone. |
| Current milestone has no open items | Review the goal, acceptance criteria, and actual result. |
| Invalid configuration, repository mismatch, or remote failure | Report the error and do not fall back to the global queue. |

If design is included, review actual screens and user flows together.
Closed issues do not automatically establish that the goal is complete.
After review, request milestone closure and the next selection. Replace the example number with an actual GitHub milestone number.

```text
I finished reviewing the current milestone. Close it and use bab:milestone to select milestone 3 as the next current goal.
```

The [verification record (Korean)](verification/milestones.md) separates local automated inspection from untested project adoption.

<a id="저장소-연결"></a>

## Repository links

When you name related repositories, setup reuses [bab link (Korean)](../plugins/bab/skills/link/SKILL.md).
You can also run link in a repository that already uses bab. It does not reinstall setup files or GitHub labels.

```text
Set up bab in this repository and link example/api and example/cms.
```

```text
Use bab:link to apply the existing link configuration managed by example/api to this repository.
```

Link records ownership and public contract locations in `.bab/links.json`.
One existing repository owns the source document. Other repositories refer to that source.
If no public contract exists, link records the repositories and marks the contract as undecided.
It does not infer contracts by reading all of the code.

Spec reads only the necessary contract sections from registered candidates.
If the existing contract is sufficient, spec adds a reference.
If an external change is necessary, spec reuses an existing issue or prepares a proposal draft.
Remote issue creation follows the scope of your request.
Wiki `issues` fields keep internal issue numbers.
A separate table records external issues, contract sources, commits, and conditions.

Read the [shared protocol (Korean)](../plugins/bab/skills/link/references/protocol.md) for file formats and relationship tables.
Read [external contracts and issues (Korean)](../plugins/bab/skills/link/references/spec-links.md) for decisions and registration steps.
The reading tools return only the selected sections.
The agent's relationship decisions, remote changes, and integration verification each need separate evidence.

<a id="시각화"></a>

## Visualization

To inspect complex behavior or relationships, read the [visualization rules (Korean)](../plugins/bab/skills/wiki/references/visualization.md).
Choose only the perspectives that answer your question.

| Perspective | Information shown |
| --- | --- |
| Scenario | One path that fails, then succeeds after a retry |
| State transition | Conditions for moves between idle, loading, results, and error states |
| Code execution | Branches and processing order in a response handler |
| Interaction | Requests and responses between a screen, API, service, and database |
| Data | Transformations of a search query and its results |
| Structure and dependencies | Relationships between screens, functions, and types |
| Change impact | Functions, screens, and tests to inspect when a response type changes |
| Verification coverage | Results and unverified items for each test case (TC) |

```text
Use bab:wiki to write a state table and state diagram for the search feature.
Include retries, cancellation, and late responses. Link the responsible units and TCs.
```

Compare the inputs and outputs in [eight search examples (Korean)](../plugins/bab/skills/wiki/references/visualization-examples.md).

Each diagram states its subject, perspective, evidence, and scope.
Distinguish expected behavior in a spec, behavior read from code, and observed execution.
For UI behavior, put state tables and diagrams in the existing feature's `흐름` section. Link the responsible units and TCs.
Spec asks about missing decisions. Audit compares diagrams, tables, code, and verification evidence.
Rendering a diagram does not prove that the behavior works.
This approach needs no server, external dependency, or new document type.
The [application verification record (Korean)](verification/visualization.md) lists actual results and unverified items.

## Hotfix verification

Use `bab:hotfix` when you request an urgent bug fix or provide an existing issue number.
It records the reproduction steps, expected result, affected behavior, and verification plan.
It uses the existing spec, sync, and audit procedures for decisions, implementation, and review.

```text
Use bab:hotfix to fix the page-number bug in issue #12.
Choose tests for the affected behavior and reuse valid execution records.
After verification, commit, push, and open a PR within the approved scope.
```

The plan covers reproduction, related unit regressions, and affected features.
It records selected commands, TCs, execution owners, excluded inspections, and reasons.
Follow affected callers until behavior stays unchanged at a clear boundary. Line count and priority labels do not establish that boundary.

Expand to full verification when project rules require it, a public contract or shared runtime path changes, or the impact cannot be bounded.
Changes to data, permission rules, dependencies, or build and test configuration also require expansion.
Unexpected failures require a new scope decision. Expansion does not authorize unrelated fixes.
If one tool cannot run a subset, use its normal full command and assess other inspections separately.

If existing CI performs full verification, use its successful result for the current PR commit.
Unless project rules also require a local full run, do not repeat the same full command locally.
Until CI finishes, record it as pending. Local results do not replace required CI.

Sync passes actual execution records to audit.
Audit reuses a successful result only when the records cover the requested scope and the inputs and execution conditions stay the same.
Include uncommitted and untracked inputs, test data, configuration, dependencies, tools, and relevant environment conditions.
A matching commit hash alone is insufficient. If inputs change, rerun the affected inspections.
If only unrelated documentation changes, code tests can stay valid while document inspections run again.

Records identify the command, scope, TCs, input contents, environment, exit code, and accessible execution evidence.
Distinguish direct execution, reuse, pending work, and unverified behavior. Keep secrets out of public records.
Audit still compares the meaning of the contracts and code.
The [shared verification rules (Korean)](../plugins/bab/skills/sync/references/verification.md) define the full criteria and record format.

## Risk-based acceptance criteria

Spec selects only security, performance, and recovery risks relevant to the change. Record one line explaining each excluded area.
Documentation changes with no behavior impact do not need every risk target. Reuse existing project policies and agreed targets with their sources.

| Relevant risk | Details to establish in the spec |
| --- | --- |
| Security | Protected data or behavior, actors, ownership, trust boundaries, and allowed or denied results |
| Sensitive data storage or deletion | Required access conditions, retention period, deletion conditions, and verification method |
| Performance | Measurement environment, dataset size, load, metric, unit, agreed target, and measurement method. Include conditions for percentiles and error rates. |
| Data changes or recovery | Data integrity, intermediate failure states, acceptable interruption and loss, and verification method |

A trust boundary is where trust in data or access permissions changes.
Use `What` for protected behavior and targets. Use `How` for failure impact and verification conditions, and `Acceptance` for observable results linked to TCs.
Ask specific questions about missing conditions. Distinguish illustrative values from actual agreements, and never mark unknown or illustrative targets as satisfied.

Wiki connects the agreed conditions to policies, features, and TCs. Sync and audit compare each criterion with the actual inspection scope and environment.
A successful full check does not prove criteria it did not cover. Reuse valid records with the same scope, inputs, and environment under existing rules.

Do not install tools as a bundle. Load tests, recovery actions, and access to operational data follow the existing authorization scope.
Distinguish skill questions and contract writing from product verification. Read the [shared procedure and illustrative examples (Korean)](../plugins/bab/skills/wiki/references/risk-based-acceptance.md).

## Spec example

Open a GitHub issue with the spec template, or ask the agent to create one.

```text
Create a spec that sends users to the last page when the requested page number exceeds the list's page count.
```

The agent asks about missing fields, shows the draft, then creates the issue with `status:proposed`.
Issue sections use English h1 headings so that agents can identify them. The issue body uses Korean.
The parser also reads older Korean h3 headings as the same fields.

| Heading | Meaning |
| --- | --- |
| `# Type` | Kind of work: feature, policy, bug, or improvement |
| `# Why` | Reason for the work |
| `# What` | Target of the change and expected behavior |
| `# How` | Agreed approach and expected effects, as a checklist |
| `# Priority` | Work order, from `P0` to `P3` |
| `# Wiki` | Paths of affected wiki pages |
| `# Acceptance` | Completion criteria, with TC IDs when possible |

For English readers, this example translates the issue text. Actual issues follow the project's writing language.
The example specifies page clamping, empty results, and integer inputs.

```markdown
# Type

Feature

# Why

Requests above the last page show a blank screen.
Users reach this screen through old shared links.

# What

When the page number is out of range, show the nearest valid page.

# How

- [ ] Clamp an invalid page number before querying the list.

# Priority

P1 (this cycle)

# Wiki

wiki/unit/page/clampPage.md
wiki/feature/list.md
wiki/policy/paging.md

# Acceptance

- Out-of-range requests show the nearest page. (FT-list-04, UT-clampPage-01~02)
- If no page exists, the clamped value is 1. (UT-clampPage-03, UT-clampPage-07)
- Clamping accepts only integers. (UT-clampPage-05~06)
```

## States and labels

| State | GitHub representation | Changed by |
| --- | --- | --- |
| Proposed | Open + `status:proposed` | Person or agent |
| Decided | Open + `status:decided` | Person or agent |
| In progress | Open + `status:in-progress` | `/bab:sync` |
| Completed | Closed as completed | PR merge with `Closes #N` |
| Reopened | Open + `status:proposed`, then decided again | Person or agent |
| Canceled | Closed as not planned | Person or agent |

| Priority | Meaning |
| --- | --- |
| `P0` | Immediately |
| `P1` | This cycle |
| `P2` | Next cycle |
| `P3` | When time permits |

CI sets priority labels from the issue body's `# Priority` value.
When an issue closes, CI removes its `status:*` labels.

| Other label | Meaning |
| --- | --- |
| `no-spec` | PR for a small change without an issue, such as a typo or documentation cleanup. Skips the issue link inspection. |
| `drift` | Issue created by monitoring for a mismatch between wiki and code |
| `blocked` | Issue stopped by `/bab:sync`. Resolve the cause, restore `status:decided`, and remove this label to return it to the queue. |

### Record decisions

- Leave a comment with the reason for each state change. The issue timeline records the spec's history.
- Keep exact implementation contracts in the wiki and local rules. Linked PRs record actual additions, changes, deletions, and verification results.
- Commit in this order: wiki, failing tests, code. Readers see the spec, test criteria, and implementation in sequence.

### Spec baselines

A baseline records a SHA-256 hash for each section of the decided issue body. It does not certify identity or prevent tampering.
For a new or renewed decision, first put the agreed changes in the body. Then create the record:

```bash
node <plugin root>/skills/spec/scripts/spec-baseline.mjs create <body file>
```

Put the full output and decision reason in one comment file. Post it with `gh issue comment <N> --repo <OWNER/REPO> --body-file <file>`.
To decide again, change to `status:proposed`, add a new reason and baseline comment, then change to `status:decided`. Keep earlier records.
These label events recheck open PRs at the same SHA. Resuming from `status:in-progress` to `status:decided` keeps the existing baseline.

The check compares the content and order of Why, What, How, Wiki, and Acceptance. It excludes Type, Priority, labels, and ordinary progress comments.
English and older Korean headings, line endings, and blank lines at the edges are normalized. Internal spaces, code, links, and condition values are preserved.
The latest record from an author with verified write permission is checked. Sync and audit separately report later decision comments that require a new decision.

```bash
node <plugin root>/skills/spec/scripts/spec-baseline.mjs check <OWNER/REPO> <N>
```

| Exit code | Result | Meaning |
| --- | --- | --- |
| `0` | `match` | The current body matches the decision record. |
| `1` | `changed` or `missing` | Changed content or a missing required record blocks progress. |
| `2` | `error` | Input, configuration, lookup, or record error. An older record cannot turn this into a pass. |
| `3` | `legacy` | Keep the existing label gate. Report the missing baseline and unverified content comparison separately. |

After a supporting checker and workflow are installed, activate required records through `.bab/spec-baselines.json` on the default branch.
The timestamp below is an example. Set `requiredSince` to the actual adoption boundary as a UTC ISO timestamp.

```json
{"version": 1, "requiredSince": "2026-12-03T00:00:00Z"}
```

The checker reads configuration at a fixed default-branch SHA. It does not trust configuration from the PR changes.
Issues created or newly decided after the boundary require a record. Existing issues do not need a bulk renewal of their decisions.
Without configuration, or for decisions before adoption, a missing record is legacy. An existing record is checked regardless of adoption.

Read the [spec procedure (Korean)](../plugins/bab/skills/spec/SKILL.md#확정-내용-기준선) and [baseline policy (Korean)](../wiki/policy/spec-baselines.md) for the exact rules.

## Wiki structure

The following examples turn the page-clamping spec from issue #12 into implementation contracts.
Choose a starting file from the [wiki templates](../plugins/bab/skills/wiki/templates/).

```text
wiki/
├── index.md                     # All pages, grouped in tables
├── log.md                       # Append-only change record
├── policy/{name}.md             # Policy
├── feature/{name}.md            # Feature
├── unit/{module}/{function}.md  # Unit: one function
├── type/{module}/{Name}.md      # Type: one type, interface, or enum
└── reference/{name}.md          # Research, background information, and sources
```

### Four contract types and reference documents

Required section names and table headers stay in Korean because the inspectors read them.
The examples translate descriptions into English while keeping those required names.
The tables use `없음` for none and `예` for yes.

| Type | Contents | Required sections | TC ID |
| --- | --- | --- | --- |
| Policy | Product and system rules, constraints, and decisions | `규칙` (rules), `적용 기능` (features) | `POL-{정책}-NN`, referenced by feature TCs |
| Feature | User behavior built from units | `구성 유닛` (units), `흐름` (flow), `관련 정책` (policies), `TC` | `FT-{기능}-NN` |
| Unit | Exact contract for one function | `시그니처` (signature), `내부 로직` (logic), `사용법` (usage), `사용처` (callers), `TC` | `UT-{함수}-NN` |
| Type | Data shape, full declaration, and fields | `정의` (definition), `필드` (fields), `사용처` (users) | None |
| Reference | Research and background information. Does not define code contracts. | `내용` (content), `출처` (sources) | None |

Frontmatter is the metadata block at the top of a page.
A feature's `## 구성 유닛` section and each unit's `## 사용처` section link to each other.
The feature's frontmatter `code` field lists implementation files. Its units must match the units that those files use.

### Policy page example

Path: `wiki/policy/paging.md`.
The policy clamps requests to valid pages and returns 1 when the total page count is zero or negative.

```markdown
---
name: paging
type: policy
issues: [12]
code: []
---

# Page range

## 규칙

| ID | 규칙 | 근거 |
| --- | --- | --- |
| POL-paging-01 | If the total page count is positive, clamp the requested number between 1 and that count. Otherwise, return 1. | #12 |

## 적용 기능

| 기능 | 적용 규칙 |
| --- | --- |
| [List](../feature/list.md) | POL-paging-01 |
```

### Feature page example

Path: `wiki/feature/list.md`.
The list feature uses `clampPage`, follows the paging policy, and tests navigation beyond the last page.

```markdown
---
name: list
type: feature
issues: [12]
code: [src/list.ts]
---

# List

The user browses items one page at a time.

## 구성 유닛

| 유닛 | 역할 |
| --- | --- |
| [clampPage](../unit/page/clampPage.md) | Clamp the requested page number to the valid range. |

## 흐름

1. Clamp the requested page number to the valid range.
2. Query and show the clamped page.

## 관련 정책

Follow `POL-paging-01` in [Page range](../policy/paging.md).

## TC

| ID | 조건 | 동작 | 기대 결과 |
| --- | --- | --- | --- |
| FT-list-04 | 3 pages in total | Open `?page=9` | Show page 3 |
```

### Unit page example

Path: `wiki/unit/page/clampPage.md`.
A reader must be able to reproduce the unit from its wiki documents and local rules alone.
This example defines integer inputs, validation order, return values, errors, and seven TCs.

````markdown
---
name: clampPage
type: unit
module: src/page
issues: [12]
code: [src/page/clampPage.ts]
---

# clampPage

Clamp a page number between 1 and the total page count.

## 시그니처

```typescript
export function clampPage(page: number, totalPages: number): number
```

| 매개변수 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| page | number | 없음 | Requested page number. An integer with an absolute value no greater than 9,007,199,254,740,991. |
| totalPages | number | 없음 | Total page count. An integer in the same range as `page`. Zero or negative means that no page exists. |

| 반환 | 의미 |
| --- | --- |
| number | Integer page number clamped to the valid range. Returns 1 if no page exists. |

## 내부 로직

Apply these branches in order. Return or throw immediately when a condition matches.

1. Make sure that both inputs are integers in the permitted range. Accept integer-valued numbers such as `3.0`. Reject fractions, non-finite values, non-numbers, and values outside the range. Throw `RangeError` in TypeScript or `ValueError` in Python.
2. If `totalPages` is zero or negative, return 1.
3. If `page` is less than 1, return 1.
4. If `page` exceeds `totalPages`, return `totalPages`.
5. Otherwise, return `page` unchanged.

## 사용법

```typescript
clampPage(9, 3) // 3
```

## 사용처

[List](../../feature/list.md)

## TC

| ID | 입력 | 기대 결과 |
| --- | --- | --- |
| UT-clampPage-01 | (0, 10) | 1 |
| UT-clampPage-02 | (11, 10) | 10 |
| UT-clampPage-03 | (5, 0) | 1 |
| UT-clampPage-04 | (3, 10) | 3 |
| UT-clampPage-05 | (1.5, 0) | Input error |
| UT-clampPage-06 | (0, 2.5) | Input error |
| UT-clampPage-07 | (5, -1) | 1 |
````

### Type page example

Path: `wiki/type/page/Page.md`.
The `Page` interface defines a one-based page index and an item count.

````markdown
---
name: Page
type: type
module: src/page
issues: [12]
code: [src/page/types.ts]
---

# Page

Represent one page of the list.

## 정의

```typescript
export interface Page {
  index: number
  size: number
}
```

## 필드

| 필드 | 타입 | 필수 | 의미 |
| --- | --- | --- | --- |
| index | number | 예 | Page number, starting at 1. |
| size | number | 예 | Number of items on one page. |

## 사용처

[List](../../feature/list.md)
````

### Frontmatter format

The parser reads the following formats. CRLF line endings and a leading BOM produce the same result.

| Format | Example |
| --- | --- |
| String | `name: clampPage`, `name: "clampPage"`, `name: 'clampPage'` |
| Inline list | `code: [src/a.ts, "src/b.ts"]`, `issues: []` |
| Multiline list | `code:` followed by lines such as `  - src/a.ts` |
| Single-string `code` | `code: src/a.ts` is read as a one-item list |
| Comment | Lines that start with `# 메모` and trailing ` # 메모` text are ignored |

### Reference page example

Put research and background documents in `wiki/reference/`.
Link each document once under `## 참고` in `wiki/index.md`.
List source material or verification records. Mark information that you cannot establish as an inference.

```markdown
---
name: browser-storage
type: reference
---

# Browser storage research

## 내용

Record the stored state observed after reconnection and the scope of the research.

## 출처

Record the research date and reproduction steps or source material.
```

Reference documents do not define code signatures or TCs. Omit the `code` frontmatter field.
Put implementation contracts in policy, feature, unit, or type pages, then link to them from the reference document.

### JSDoc in code

The wiki owns the full description.
To avoid maintaining the same text twice, keep only a one-line summary and wiki path in code.

```typescript
/** 페이지 번호를 범위 안으로 맞춥니다. @see wiki/unit/page/clampPage.md */
export function clampPage(page: number, totalPages: number): number {
```

### TC IDs

- Use `UT-{함수}-NN`, `FT-{기능}-NN`, or `POL-{정책}-NN`.
- Keep IDs unique across the wiki. Do not reuse deleted IDs.
- Include the TC ID in the test name. Audit uses this ID to match wiki entries to tests.

### Document completeness

A complete contract lets a reader reproduce the implementation without reading existing code or issues.
`drift-check` inspects the formats and declarations below.
PR inspection, drift monitoring, and `/bab:audit` use the same inspector.
The agent inspects behavioral meaning and required branch order, then tests them.

| Page | Inspection |
| --- | --- |
| Unit | Each signature parameter has a row with the same name and type in `매개변수`, plus a nonempty description. Extra rows also fail. |
| Unit | The type in `반환` matches the signature's return type. Include `void` returns. |
| Unit | `내부 로직` has numbered steps, `사용법` has a code block, and `TC` has rows. |
| Type | Each field or enum member in `## 정의` has a matching name, type, and nonempty description in `필드`. |
| Feature and policy | Features have `구성 유닛` links and TC rows. Policies have `규칙` rows. |
| Reference | `내용` and `출처` are nonempty. Code declarations are not compared. |
| All classified pages | No template placeholders such as `{...}` remain. |

`wiki/index.md` must link each page once under its correct policy, feature, unit, type, or reference category.
Reference pages use the `reference/` path and `## 참고` category.
Duplicate entries, incorrect categories or paths, and missing pages fail inspection.
General navigation links do not count as category entries.
For UI states or asynchronous events, add the [feature flow pattern (Korean)](../plugins/bab/skills/wiki/references/ui-async-pattern.md) to the feature page.
Keep the unit contracts that define function names and parameters.

Parameter names in tables can omit `?` and `...`.
Type comparison ignores differences in whitespace and separators such as `;` and `,`.

For JavaScript units, put the actual declaration in the signature and define the type contract in tables.
If the declaration has no type annotations, the comparison of declaration and table types remains unverified.
Use TCs to test the behavior.

### Writing rules

Wiki pages, issue bodies, PR bodies, and commit messages follow the [Korean writing rules](../plugins/bab/skills/wiki/references/writing-rules.md).
The glossary assigns one meaning to each term. `prose-check.mjs` inspects selected expressions and sentence length.
Replies to users follow the [final briefing rules](#final-briefing-rules).

For PRs, the [document quality report](../wiki/feature/document-quality-report.md) compares Markdown in `wiki/`, `docs/`, root `README*.md`, and bab skill documents with the base commit. It skips files with identical content. It lists new prose findings in the Actions summary. Findings do not fail the PR. An execution error fails the check. A person still reviews terms and agreed behavior.

Keep secrets and raw personal information out of issues, PRs, wiki pages, and CI logs.
Record verification with masked samples, commands, and result summaries.
Read [sensitive information in public records (Korean)](../plugins/bab/skills/wiki/references/writing-rules.md#공개-기록의-민감정보) for details.

---

## Code conventions

Keep project code conventions in one shared document inside the repository.
If you use Claude Code and Codex together, point root `CLAUDE.md` and `AGENTS.md` to the same relative path.
If a shared document already exists, use it.
This repository keeps Ponytail, YAGNI, and TypeScript rules in its [shared project rules (Korean)](../.agent/rules/GEMINI.md#코드-컨벤션).
Both entry files link to those rules as follows:

```markdown
Before you start work, read and follow the [shared project rules](.agent/rules/GEMINI.md).
```

[bab audit (Korean)](../plugins/bab/skills/audit/SKILL.md) inspects only conventions adopted by the target's rules or tool configuration.
For example, if the project sets a 200-line limit, audit uses 200 lines.
If the project sets no naming rule, audit does not inspect naming.
If rules conflict without a defined priority, audit reports the evidence and leaves the result undecided.

Add required conventions to the repository's linter or formatter configuration too.
bab setup does not install code conventions automatically.
Bab's GitHub Actions inspect wiki contracts and issue and PR rules. They also report new prose findings.

---

<a id="ci-가드레일"></a>

## CI guards

GitHub Actions runs the same rules when an agent skips an inspection or a person opens a PR directly.
`/bab:setup` installs `.github/workflows/bab.yml`.

| Event | Inspection or action | Failure condition or result |
| --- | --- | --- |
| PR opened, edited, pushed, or relabeled | Issue link | Without `no-spec`, link a real issue with `Closes #N` or `Refs #N`. HTML comments and fenced or inline code are excluded. |
| Same PR events | Decision gate | A `Closes` issue must be open and carry `status:decided` or `status:in-progress`. Baseline results `changed`, `missing`, and `error` also fail. Report legacy separately. |
| Same PR events | Contract match and document completeness | Run `drift-check` on base and PR. New mismatches, missing details, or deletion of an existing `wiki/index.md` fail. String contents are not declarations. |
| Same PR events | Document quality report | List new prose findings in the Actions summary. Findings are advisory. An execution error fails the check. |
| Issue body edited, `status:*` label changed, closed, or reopened | Open PR reinspection | Read the current body and state. Update `bab / issue gate` on linked PRs, including the same SHA. |
| Issue opened or edited | Priority synchronization | Set `P0` to `P3` labels from `# Priority`. |
| Issue closed | Status cleanup | Remove `status:*` labels. |

If the issue gate fails, open the Actions summary from the PR status to find the cause.
If several open PRs share a commit, all must pass before that commit's status passes.
Label changes made with the default GitHub Actions token do not always trigger another run.
In that case, run the `bab` workflow manually to inspect all open PRs again.
Scheduled runs perform the same inspection.

### How it works

Inspection logic lives in this repository. Each target repository keeps a short file that calls the reusable workflow.
After a rule change, create a new tag and update each target repository's reference.

```mermaid
flowchart LR
  A[Target repository<br/>.github/workflows/bab.yml] --> B[bab-skill<br/>bab-guard.yml]
  B --> C[PR contract inspection]
  B --> F[PR document quality report]
  B --> D[Issue label synchronization]
  B --> E[Issue gate for open PRs]
```

```yaml
jobs:
  guard:
    uses: freevue/bab-skill/.github/workflows/bab-guard.yml@v3.0.0
    with:
      bab-ref: v3.0.0
```

> [!TIP]
> When you update from v0.7.3 or earlier, also apply the events and permissions from the [installation template](../plugins/bab/skills/setup/assets/workflows/bab.yml).
> To block merges when issue links or decisions fail, run the `bab` workflow manually once.
> After the new results appear on open PRs, require both `guard / pr` and `bab / issue gate` in branch protection.
> The first inspects contracts. The second inspects issue links and decision state.

---

<a id="드리프트-감시"></a>

## Drift monitoring

Drift is a mismatch between wiki contracts and code.
Monitoring finds these mismatches on a schedule and creates issues.
It catches changes made outside `/bab:sync`, such as direct edits outside the skills.
GitHub Actions runs the schedule, so your computer can be off.

```mermaid
flowchart LR
  A[Default branch push · Daily · Manual] --> B[drift-check]
  B -->|Mismatch| C[Create or update drift issue<br/>status:proposed]
  B -->|Resolved| D[Close undecided drift issue]
  C -->|Decide the approach| E[/bab:sync/]
  E --> A
```

### Triggers

| Trigger | Timing |
| --- | --- |
| Default branch push | After a merge |
| schedule | Daily at 00:00 UTC, or 09:00 in Korea |
| workflow_dispatch | Manual run from the Actions tab |

### Detected mismatches

| Kind | Condition |
| --- | --- |
| Signature mismatch | The declaration in unit `## 시그니처` differs from the exported declaration in `code` after whitespace normalization. |
| Type definition mismatch | The declaration in type `## 정의` differs from the exported type, including fields. Whitespace and separator differences are ignored. |
| Missing code | A `code` file is absent, or it does not export the unit or type name. |
| Undocumented export | A file referenced by a unit or type exports another function or type without a page. Feature file exports are excluded. |
| Unused component unit | A feature lists a unit that its `code` files do not use through imports, calls, or JSX. |
| Missing component unit | A feature's `code` uses a documented unit but omits it from `구성 유닛`. |
| Caller mismatch | Feature `구성 유닛` and unit `사용처` do not link to each other. |
| Incomplete document | Missing or extra parameter, return, or field rows. Type mismatches, empty descriptions or sections, or leftover placeholders. |
| Wiki structure | A `wiki-check` violation. |

The drift inspector does not inspect test existence or execution results.
Each repository's tests establish actual behavior. The agent compares wiki TCs with test results.
Reference inspection covers links, index entries, content, and sources. References are counted separately from contract pages.
If there are no contract pages or structural violations, the inspector reports `검사 대상 없음` and exits with code `3`.
Only a completed inspection of contract pages without mismatches reports `불일치 없음`.

Run the same inspector locally with the command below.
`/bab:audit` and the PR contract inspection also use this script.
Replace `<저장소 루트>` with the repository root.

```bash
node plugins/bab/ci/drift-check.mjs <저장소 루트>
```

### Language detection and unverified checks

The code path extension selects the implementation language.
`.js`, `.mjs`, `.cjs`, and `.jsx` select JavaScript. `.ts`, `.mts`, `.cts`, and `.tsx` select TypeScript.
`.rs` selects Rust. The checker compares supported top-level functions and structs, parameters, return types, fields, and direct calls.
Generics, lifetimes, where clauses, and nested comments use a Rust-specific token reader.

The reader also supports external mod declarations, grouped use, non-generic inherent impl methods, and receivers with known explicit types. Unsupported Rust syntax produces `unsupported-syntax`. This includes trait or generic impl blocks, traits, enums, tuple structs, macros, and conditional attributes.
The checker does not compile Rust or verify behavior. Read the [Rust contract](../wiki/feature/drift-language-support.md#rust-지원-범위) for the exact boundary.
A feature implemented only by skill documents uses `code: []` and keeps links to its composing skills.

Other extensions and extensionless paths have an unknown language.
Normalize code fence aliases, letter case, and surrounding whitespace before comparison.
An unlabeled fence inherits a language only when every code path has the same known language.
Conflicting known languages are a document violation. Mixed, unsupported, and unknown languages remain unverified.

Continue document structure, required content, link, and file existence checks.
Do not report a declaration as missing because its language cannot be read.
JSON `items` holds actual violations. `unverified` holds separate unverified records.
`checkedPageCount` plus `unverifiedPageCount` equals `pageCount`.
`checkedTargets` lists wiki and code paths with evidence for issue resolution.
Exclude unverified wiki and related code paths, and preserve their existing issues.
Regenerate old JSON and reports with invalid counts using the same checker version.

| Code | drift-check | drift-diff |
| --- | --- | --- |
| `0` | No actual violations or unverified checks | No new violations or unverified head checks |
| `1` | Actual violation | New violation or index/specification deletion guard |
| `2` | Input or execution error | Input, report, or execution error |
| `3` | No specification targets | Not used |
| `4` | Unverified checks remain | Unverified head checks remain, including existing ones |

When actual violations and unverified checks coexist, drift-check returns 1 and preserves both records.
A comparison without targets still returns 0, which does not prove complete verification.
CI stops immediately on checker code 2 and does not convert code 4 into success.
Only valid reports from checker codes 0, 1, 3, and 4 reach the next step.
For issue reporting, code 0 means synchronization succeeded, not that contracts match.
The reporter preserves unverified targets, synchronizes checked targets, and returns 4 when checks remain unverified.

### Issue creation and updates

New monitoring issues use `버그` in `# Type`. Existing issues with the `drift` label may keep the older `드리프트` type and their existing body.

- Create one issue per page or code file. In existing open issues, update only automated results. Preserve the person's approach and body text.
- Add `현재 드리프트 검사 결과` once to issues from older versions. Use the spec form and labels `status:proposed`, `P2`, and `drift`.
- A person or agent chooses the approach. After deciding to match code to wiki, use `/bab:sync`. Wiki changes need a spec-change reason comment.
- If drift resolves before a decision, CI closes the issue and removes status labels. Decided issues stay open with a resolution note.
- Create at most 10 new issues per run. List remaining items in the summary and create them in later runs.
- Run one drift job at a time. Overlapping push and scheduled jobs wait in sequence to prevent duplicate issues.

> [!NOTE]
> If the initial wiki has no contract pages or reference structure violations, report `검사 대상 없음` and skip issue synchronization.
> Report structural violations in reference documents as mismatches.
> If `wiki/index.md` cannot be read, skip issue synchronization too.
> Inspect only regular code files inside the repository.

---

### Independent acceptance and counterexamples

For contract changes that can affect access rights, money, or data integrity, define inputs and expected results from an agreed contract before reading the implementation. Record the source version and test relevant allowed, denied, and failure cases. Disclose artifacts already read and the limits of reviewer, artifact, and expectation separation. Missing or conflicting evidence remains unverified. Small local edits do not require another reviewer or approval.

Use the [acceptance procedure](../plugins/bab/skills/sync/references/independent-acceptance.md).

### Repeated skill evaluation

For changes to permission, verification scope, or evidence decisions, compare relevant fixed cases. Keep the rubric from the evaluated agent and run each of two versions at least twice. Preserve actual responses. Do not offset serious failures with successes elsewhere. Record sample limits and differences in execution conditions. Do not infer overall quality gains from a small sample.

[Evaluation procedure](../plugins/bab/skills/audit/references/skill-evaluation.md)

### Operational handoff

For changes that affect operations, link the target environment and version, post-deployment checks, observation period, failure criteria, recovery steps, and owners in the PR. Ask about missing values and state limits for irreversible data changes. Record implementation checks and current operational acceptance separately. Distinguish pending deployment, missing execution permission, and missing evidence. For changes without operational impact, record one reason.

[Handoff procedure](../plugins/bab/skills/wiki/references/operational-handoff.md)

### Design decision evidence

For important contract, storage, permission, or shared-structure decisions, record actual alternatives, the choice, accepted drawbacks, and review conditions in the existing Why and How. Separate facts from assumptions and unmeasured claims. Explain constraints when only one option is viable. Link current constraints and review conditions in wiki policies. A review condition triggers a proposal, not an automatic policy or code change. Small local edits need no separate design document or approval.

[Design decision procedure](../plugins/bab/skills/wiki/references/design-decisions.md)

### Native Rust checks

For native Cargo fmt, clippy, and test checks, use the [Rust execution procedure](../plugins/bab/skills/audit/references/rust-verification.md). Invoke it explicitly with existing tools and a lockfile. It does not install tools or download dependencies. Cargo success does not clear unverified wiki relationships or establish operational acceptance.

## Spec queue

The queue selects decided issues in a fixed order and runs bab sync one issue at a time.
Use an agent's repeat feature only when the user requests it.

```mermaid
flowchart LR
  A[Queue run request] --> M[Read current milestone scope]
  M --> L[Claim repository]
  L --> B[queue-next]
  B -->|Next issue| C[bab sync]
  B -->|Empty or waiting| D[Exit without changes]
  C -->|PR created| E[Release claim · Review · Merge]
  C -->|Stopped| F[Record reason · Release claim]
```

### Run the queue

| Environment | Method |
| --- | --- |
| Claude Code | Enter `/bab:sync next` for one run. |
| Codex | Select `bab:sync` and ask it to process the next issue with `next`. |
| Other agent | Read bab sync's `SKILL.md` and follow the `next` procedure. |

For approved GitHub changes, use `claim.mjs` to claim the whole repository before selecting a queued issue.
Claim it for work on an explicit issue number too.
Release only the claimed SHA, using that same SHA, when work ends or stops.
If the agent exits unexpectedly, make sure that its work stopped before you release the claim manually.
Local drafts without remote changes have no coordination guarantee.

### Selection rules

[`queue-next.mjs`](../plugins/bab/skills/sync/scripts/queue-next.mjs) selects the next issue.
The same repository state always produces the same choice.

If milestone management is enabled, candidates belong to the current milestone.
The limit and wiki path protection still include work in progress across the repository.
The queue reads all issue pages and excludes pull requests.
If any page fails, selection ends with an error. It does not choose work from a partial list.

| Order | Rule |
| --- | --- |
| 1 | Select open issues whose only status label is `status:decided`. Exclude `blocked` issues. |
| 2 | Wait when unblocked open `status:in-progress` issues reach the limit, which defaults to 1. |
| 3 | Normalize `# Wiki` paths from the actual body and skip candidates that overlap work in progress. Protect blocked in-progress issue paths too. |
| 4 | Sort by priority from `P0` to `P3`, then oldest first. Issues without a priority label come last. |

> [!IMPORTANT]
> The default limit is one unblocked issue in progress.
> To change it, pass `--max-in-progress N`.

Headings, priorities, and Wiki paths inside code fences or HTML comments are examples and are excluded. Candidates with no paths or paths outside wiki are skipped with a reason. Invalid protected paths in work in progress stop the query with an error.

### Stopping and `blocked`

If a gate fails before work starts, leave the issue unchanged.
After work starts, add `blocked` and a reason only when issue changes are approved and one of these conditions applies.

- The same cause produces three failures.
- A fix needs work outside the issue scope, or a CI failure needs a spec change.

After resolving the cause, remove `blocked`.
To restart an issue that already carried `status:in-progress` through the queue, restore `status:decided`.

---

## Final briefing rules

The agent reports the result, reason for the change, and verification in short paragraphs.
At the end, it states omitted or unverified scope and remaining risks.
Detailed change tables and TC results stay in the PR.

The [shared briefing rules and examples (Korean)](../plugins/bab/skills/setup/assets/claude-section.md#최종-브리핑) are the source of truth.
bab setup adds them to the selected instruction file.
Setup preserves an existing bab section. To adopt newer rules, compare that section with the source and apply the changes.

---

## Global configuration

bab follows the active agent's instructions and repository rules.
You do not need to install another agent's global files.
GitHub changes and pushes stay within the scope that the user approved.

---

## Use other agents

For agents without plugin installation, use the Markdown skills and Node scripts directly.
Use the whole `plugins/bab/` directory to preserve relative paths.

| Task | Method |
| --- | --- |
| Repository setup | Run `setup.mjs` with the commands below. |
| Wiki structure inspection | Run `wiki-check.mjs` to find broken links, missing index entries or sections, and duplicate TC IDs. |
| Workflow instructions | Link to `plugins/bab/skills/*/SKILL.md` from the other agent's instruction file, such as `AGENTS.md`. These are ordinary Markdown files. |

Replace `<저장소 루트>` with the repository root and `<wiki 폴더>` with the wiki directory.
First preview setup, then run it without `--dry-run` to apply it.

```bash
node plugins/bab/skills/setup/scripts/setup.mjs <저장소 루트> --instructions AGENTS.md --skip-labels --dry-run
```

```bash
node plugins/bab/skills/setup/scripts/setup.mjs <저장소 루트> --instructions AGENTS.md --skip-labels
```

```bash
node plugins/bab/skills/audit/scripts/wiki-check.mjs <wiki 폴더>
```

| Option or exit code | Meaning |
| --- | --- |
| `--instructions` | Select `AGENTS.md` or `CLAUDE.md`. |
| `--dry-run` | Preview the result without changes. |
| `--skip-labels` | Skip GitHub label creation. |
| `0` | Success or no violations. |
| `1` | Unsafe installation path, failed label operation, or wiki violations. |
| `2` | Invalid path or option. |

---

<a id="현재-한계"></a>

## Current limits

> [!WARNING]
> The following items are not automated or verified.

| Limit | Effect | Available action |
| --- | --- | --- |
| No code verification | Bab CI inspects issue links, decision state, and contract matches. It does not inspect test existence or run tests. | Keep the repository's existing test workflow. |
| Limited declaration recognition | Functions: `export function`, `export const ... =>`, `export const ... = function`. Types: `export type`, `interface`, `enum`. Classes and re-exports are excluded. | Use `/bab:audit` for judgment-based inspection. |
| Partial YAML support | Frontmatter supports strings, lists, and comments. Nested objects and multiline strings are excluded. | This supports bab's `name`, `type`, `module`, `issues`, and `code` fields. |
| Destructured parameters compared as source text | A parameter such as `{ a, b }: Options` does not have one name. The table must use `{ a, b }`. | Follow the template comments and wiki skill rules. |
| Only feature-to-unit relationships inspected | Unit-to-unit calls are excluded. Name-based matching cannot distinguish equal function names from different modules. | Inspect these relationships during review. |
| No interpretation of internal logic | Scripts do not establish that wiki logic order matches actual behavior. | Use review and `/bab:audit` judgment. |
| Claims do not expire automatically | If an agent stops unexpectedly, the next sync waits. | Use `claim.mjs status` and release only the stopped job's SHA. |
| Setup preserves existing sections | Repositories that already use bab do not receive new rules automatically. | Compare `setup --dry-run` results with the source and apply necessary changes manually. |

---

## Repository structure

```text
bab-skill/
├── .agent/rules/GEMINI.md         # Shared project rules for both agents
├── .agents/plugins/marketplace.json  # Codex marketplace
├── .claude-plugin/
│   └── marketplace.json          # Claude Code marketplace
├── .github/
│   ├── workflows/bab-guard.yml   # Reusable CI workflow called by all repositories
│   └── ...                       # Issue form, PR template, and caller workflow
├── wiki/                         # Feature and unit contracts, plus change records
├── test/                         # Regression tests for bab scripts
├── AGENTS.md, CLAUDE.md           # Entry files that link to shared rules
└── plugins/bab/
    ├── plugin.json               # Shared plugin manifest
    ├── .claude-plugin/plugin.json
    ├── ci/                       # CI: pr-guard, issue-sync, drift-check, drift-report, drift/
    └── skills/
        ├── setup/
        │   ├── SKILL.md
        │   ├── scripts/          # setup.mjs entry point, steps.mjs installation steps
        │   └── assets/           # Issue form, PR template, workflow, labels, wiki skeleton, instructions
        ├── milestone/            # Existing spec grouping, current goal, and reader
        ├── link/                 # Repository links and public contract reader
        ├── hotfix/SKILL.md        # Verification plan for urgent fixes
        ├── spec/SKILL.md         # Issue creation, inspection, and state changes
        ├── issues/SKILL.md       # Issue list grouped by state
        ├── wiki/
        │   ├── SKILL.md
        │   ├── templates/        # policy.md, feature.md, unit.md, type.md, reference.md
        │   └── references/writing-rules.md  # Korean writing rules and glossary
        ├── sync/
        │   ├── SKILL.md          # Issue to wiki to code to PR, including queue mode
        │   ├── scripts/queue-next.mjs  # Select the next issue from the spec queue
        │   └── references/principles.md
        └── audit/
        │   ├── SKILL.md
        │   └── scripts/          # wiki-check.mjs, frontmatter.mjs, prose-check.mjs
```

Run regression tests with Node 20 from the bab repository.
GitHub Actions runs the same command.

```bash
node --test test/*.test.mjs
```

---

## Frequently asked questions

<a id="이미-코드가-많은-프로젝트에도-적용할-수-있나요"></a>

### Can I use bab in a project with existing code?

Yes. After `/bab:setup`, use `/bab:wiki` in ingest mode to document existing code once.
For example, ask the agent to document the existing code in `src/page`.

- Only this first pass runs from code to wiki.
- Mark functions without tests as `TC 미정`.
- Treat rules found in code as policy candidates. A person decides which policies to adopt.
- After ingest, use the issue-to-wiki-to-code direction for that scope.

### What if the spec changes during PR review?

`/bab:sync` does not change the spec during implementation.

1. A person or agent records the changed spec in the issue body and comments under `/bab:spec` rules.
2. Change to `status:proposed`, add a new reason and baseline, then change to `status:decided`.
3. Run `/bab:sync` again. It starts with wiki updates on the same branch.

For a closed issue, first leave a reason comment and reopen it.
Keep only `status:proposed` as its status label, then decide it again.

### How do spec updates link to PRs?

| Situation | PR body | Result |
| --- | --- | --- |
| PR completes the spec | `Closes #N` | The issue closes when the PR merges. |
| Partial implementation or follow-up | `Refs #N` | The PR refers to the issue without changing its state. |

Include `#N` as the last item in the commit body too.
The issue timeline records both the PR and commits.

Record actual additions, changes, and deletions in the PR's change table.
For deletions, include the old path or a diff link.
For each completion criterion, link a wiki rule or TC to execution evidence in the verification table.
Put continuing decisions in policies or related documents.
[bab audit (Korean)](../plugins/bab/skills/audit/SKILL.md) inspects these links in both directions.

> [!NOTE]
> `/bab:sync` currently uses only `Closes #N`.
> The `Refs #N` procedure applies when a person opens the PR.

### What if the repository has no test tool?

Record the failing-test step as `건너뜀`.
During verification, run the wiki TCs directly and record each TC ID's result in the PR Verification table.

### Do small changes such as typos need an issue?

No. Handle requests without issues as ordinary work.
Bab's spec procedure applies only to work with a spec.
Add `no-spec` to the PR to skip the issue link inspection.
If behavior changes, record an issue so that readers can find the reason later.

---

<a id="변경-이력"></a>

## Change history

There is no tag for v0.1.0. Tags start at v0.2.0.
Caller workflows in other repositories refer to the latest tag.

| Version | Kind | Changes |
| --- | --- | --- |
| v0.1.0 | Feature | Six skills, setup script, wiki structure inspection, issue form, PR template, and final briefing rules. |
| v0.2.0 | Feature | CI guards for issue links, decision state, wiki structure, priority label synchronization, and closed-issue status cleanup. |
| v0.3.0 | Feature | Drift monitoring on default branch pushes, daily schedules, and manual runs. Mismatches create `drift` issues. |
| v0.4.0 | Feature | Spec queue with `/bab:sync next` and `blocked`. |
| v0.5.0 | Feature | PR contract guard fails only for new mismatches. Drift inspection excludes comparison with test TCs. |
| v0.6.0 | Feature | Expanded contract model: type pages and feature-unit relationship inspection. |
| v0.6.1 | Fix | Fixed false mismatches for type fields separated by newlines. |
| v0.6.2 | Fix | Fixed false positives and crashes with CRLF, BOM, quoted values, and multiline lists. Serialized drift jobs. |
| v0.6.3 | Cleanup | Korean writing rules, `prose-check.mjs`, audit document inspection, `any` rules, and scanner cleanup. |
| v0.7.0 | Feature | Document completeness inspection. Issues serve as TODOs. People or agents can decide, close, or cancel them. Replaced the template with h1 Markdown in `spec.md`. |
| v0.7.1 | Cleanup | English issue headings: `Type`, `Why`, `What`, `How`, `Priority`, `Wiki`, `Acceptance`. Older Korean headings remain supported. |
| v0.7.2 | Fix | Index deletion detection, code path limits, preserved drift decisions, close-label cleanup, blocked queue limits, and issue references. Added 13 regression tests to CI. |
| v0.7.3 | Feature and fix | Shared Claude Code and Codex skills, selectable instruction file, and symlink inspection for setup paths and wiki. Expanded regression tests to 22. |
| v0.7.4 | Fix | Excluded declarations inside strings. Reinspect linked open PRs after issue state changes. Expanded regression tests to 26. |
| v0.7.5 | Documentation and skills | Shared project rules for `AGENTS.md` and `CLAUDE.md`. Audit inspects only adopted code conventions. |
| v0.7.6 | Documentation and skills | Defined issue, wiki, and PR roles. Added change and evidence records, unit reproduction from documents, briefing rules, and README cleanup. |
| v0.7.7 | Fix and contracts | Improved reopening and spec body lookup. Fixed scope, pinned-tag instructions, and installed links. Added label contracts and two-language unit reproduction evidence. Expanded regression tests to 56. |
| v0.7.8 | Documentation | README request examples for spec creation, decision, implementation, PRs, setup, ingest, audit, and unit reproduction. Installed README links to examples. |
| v0.8.0 | Documentation and skills | README explains `setup → spec → sync` and sync steps. Spec asks about missing task descriptions. Guide examples match wiki templates. |
| v0.8.1 | Documentation | Shorter README text and four steps that separate initial setup from repeated issue work. |
| v0.9.0 | Skills and inspection | Issue overview tables, optional Husky, remote claims, empty inspection states, index rules, update differences, sensitive information rules, and UI/asynchronous flow patterns. |
| v0.9.1 | Hotfix | Added the `reference` template and structure inspection. Count references separately from contract pages. |
| v1.0.0 | Stable release | Public contracts for skill names, issue states, wiki types and sections, and drift status codes. Improved UI examples and audit evidence comparison. |
| v1.0.1 | Repository links | Independent link skill, setup reuse, public contract and issue protocols. Spec, wiki, sync, and audit distinguish external contracts and relationships. |
| v1.0.2 | Visualization | Eight perspectives with evidence labels and links between UI tables, diagrams, units, and TCs. Updated spec, audit, and README. |
| v1.1.0 | Hotfix verification | Added bab:hotfix, affected verification, full-scope escalation, and evidence reuse between sync and audit. Split English and Korean guides and preserved matching README links. |
| v2.0.0 | Rust comparison and inspection contracts | Adds Rust function and struct checks, language detection, exit code 4, required JSON coverage, and PR/issue protection. |
| v2.0.1 | Repository inspection cleanup | Pins regression test discovery and checks plugin and workflow version references. Plugin behavior and public contracts do not change. |
| v2.1.0 | Optional milestones | Groups existing specs by goal and connects spec, sync, and issues to the current goal. Preserves existing decisions and workflows before adoption. |
| v3.0.0 | Public skill and document inspection | Removes `bab:simple-english`, uses Korean writing rules in spec, wiki, sync, and audit, and reports new prose findings on PRs. |
| v3.1.0 candidate | Acceptance and Rust checks | Adds baselines, risk and independent acceptance, repeated evaluation, operational and design records, input fixes, and Cargo checks. Not published. |

If a repository uses v0.6.0, update it to v0.6.1 or later.
Version v0.6.0 has a bug with fields separated by newlines.

---

## Roadmap

- [x] CI guards: issue links, decision state, wiki structure, priority synchronization, and closed-issue cleanup. Released in v0.2.0.
- [ ] npx installer: wrap `setup.mjs` and publish it on npm.
- [x] Codex marketplace and `AGENTS.md` setup support.
- [x] Drift monitoring: find wiki and code mismatches daily and create issues. Released in v0.3.0.
- [x] Spec queue: process decided issues by priority with `/bab:sync`. Released in v0.4.0.
- [x] PR contract guard: block new wiki and code mismatches before merge. Released in v0.5.0.
- [x] Expanded contract model: inspect type pages and feature-unit relationships. Released in v0.6.0.
- [x] Document completeness: inspect function names and individual parameters. Released in v0.7.0.

## License

This project uses the [MIT license](../LICENSE).
The principles summary in [`principles.md`](../plugins/bab/skills/sync/references/principles.md) draws on [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, also under MIT.
