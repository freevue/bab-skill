<div align="center">
  <img src="docs/assets/bab.svg" width="96" height="96" alt="bab logo: a document above a bowl">
  <h1>bab</h1>
  <p>Plan a change with an agent, then implement and review it.</p>
  <p>Claude Code · Codex · GitHub Actions</p>
  <p><a href="README.md">English</a> · <a href="README.ko.md">한국어</a></p>
  <p><a href="docs/releases/v3.1.0.md">v3.1.0 candidate</a> · <a href="https://github.com/freevue/bab-skill/releases/tag/v2.1.0">v2.1.0</a> · <a href="LICENSE">MIT</a></p>
</div>

bab is a set of agent skills for development work.
Record the change in a GitHub issue. Keep implementation contracts in the repository's `wiki/`. Review code changes and test results in a pull request (PR).

[Install](#install) · [Quick start](#quick-start) · [Milestones](#milestones) · [Change history](docs/guide.md#change-history) · [Detailed guide](docs/guide.md)

[v3.1.0 candidate](docs/releases/v3.1.0.md) adds spec baselines, risk and independent acceptance, repeated skill evaluation, operational and design records, and Rust checks. It is not published. Update installations after the release is available.

[v3.0.0](docs/releases/v3.0.0.md) adds Korean documentation rules and PR prose reports. It removes the `bab:simple-english` skill.

## Install

Use bab in a project managed with Git and hosted on GitHub. You need Git, Node.js 18 or newer, and the GitHub CLI (`gh`).
You need write access to the repository to create issues and PRs. If you are not signed in with the GitHub CLI, run:

```bash
gh auth login
```

Use the installation commands for your agent.

### Claude Code

```bash
claude plugin marketplace add freevue/bab-skill
claude plugin install bab@bab-skill
```

### Codex

Run these commands in a Codex CLI version that supports plugins.

```bash
codex plugin marketplace add freevue/bab-skill
codex plugin add bab@bab-skill
```

## Quick start

After installation, open a new chat in your target project. Enter the requests below in order.
To call a skill directly in Claude Code, add `/`, as in `/bab:setup`. If a skill does not appear, restart the agent.

### 1. Prepare the repository

```text
Run bab:setup in this repository. Install the GitHub labels too.
```

The agent prepares wiki folders, issue and PR templates, and CI. Run this step once per repository.
For existing code, read [Apply bab to an existing project](docs/guide.md#can-i-use-bab-in-a-project-with-existing-code).

### 2. Describe the change

This example keeps page numbers within a valid range. Replace the problem and expected behavior with your own task.

```text
The list shows a blank screen when the page number is out of range.
Use bab:spec to create an issue for this fix. Set priority to P1.
Numbers below 1 must show the first page. Numbers above the last page must show the last page.
If the list is empty, return an empty list. Ask me about any missing decisions.
```

The agent asks about missing decisions and records the change in an issue. This agreed change is the spec.

Define relevant security, performance, and recovery targets with [risk-based acceptance criteria](docs/guide.md#risk-based-acceptance-criteria).

### 3. Review and approve the spec

Read the issue to make sure that it describes the behavior you want. Replace the example number `#12` with the actual issue number.
If you agree, send the request below. If you want changes, update the issue first.

```text
I approve the page-number behavior in issue #12.
Use bab:spec to record the reason and mark the issue as decided.
```

[Spec baselines](docs/guide.md#spec-baselines) distinguish the decided body from later changes.

### 4. Build and review the PR

```text
Use bab:sync 12 to write the wiki, tests, and implementation.
After verification, commit and push the change, then open a PR.
Record the changes and test results in the PR. Check CI for its current commit.
```

The agent writes the wiki contracts first, then matches the tests and code to them.
Read the changes and verification results in the PR before you decide to merge. Repeat steps 2 to 4 for each change.

## Milestones

When the growing list of specs becomes hard to review, use `bab:milestone` to group them by goal.
This setup reads existing open specs and defines scope and acceptance criteria for joint review. Functionality and design can share a goal.

```text
Use bab:milestone to group existing specs by goal and enable milestone management.
List the included specs and acceptance criteria for each goal. Show the current milestone.
```

After adoption, use `bab:spec` to assign new specs to milestones and follow the existing decision procedure.
Use `bab:sync next` to process one decided issue in the current milestone. Use `bab:issues` to inspect progress by goal.
Review the current result before selecting the next goal.
Projects without milestone management keep the existing workflow. Read the [configuration, usage, and review guide](docs/guide.md#milestones).

## Hotfixes

Use `bab:hotfix` for an urgent bug fix. It plans verification, then uses the existing spec, sync, and audit steps.

```text
Use bab:hotfix to fix the page-number bug in issue #12.
Choose tests for the affected behavior and reuse valid execution records.
After verification, commit, push, and open a PR within the approved scope.
```

The [hotfix guide](docs/guide.md#hotfix-verification) explains scope selection, full verification, and evidence reuse.

## Visualization

Ask `bab:wiki` to explain a complex flow or relationship with a diagram.
The [usage guide and examples](docs/guide.md#visualization) compare state transitions, code execution, and data flow.

## Updates

To update an existing installation, follow the [update guide](docs/guide.md#plugin-and-ci-updates).
It covers installation scope, pinned tags, and GitHub Actions versions.

## Change history

Read the [version history](docs/guide.md#change-history) for a summary of changes.
The [release notes](https://github.com/freevue/bab-skill/releases) record verification results and update steps for each release.

[Skill index (Korean)](docs/workflow.md#스킬-목록) · [Optional configuration](docs/guide.md#optional-configuration) · [Check scope and limits](docs/guide.md#current-limits)
