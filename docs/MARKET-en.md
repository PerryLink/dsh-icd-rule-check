# ICD Coding Rule Check (`dsh-icd-rule-check`)

An offline, read-only DeepSeek Harness plugin for medical coders and hospital QA teams. It reads a JSON or YAML inpatient medical-record front-page coding sheet and evaluates 12 rules (`IC-001`–`IC-012`) in `rules/icd-rule-check.yaml` for ICD-10 and ICD-9-CM-3 syntax, duplicates, dagger/asterisk pairing, required principal diagnosis, and T80–T88 complication secondary-coding cues.

## Highlights

- **12 tiered coding rules**: Covers ICD-10 format (`IC-001`, stripping `†`/`*` first), duplicate diagnoses (`IC-002`), dagger/asterisk pairing (`IC-003`), diagnosis-to-procedure mapping (`IC-005`), admission-condition exclusion (`IC-006`), ICD-9-CM-3 format (`IC-007`), required principal diagnosis (`IC-009`), T80–T88 secondary-code cues (`IC-011`), and Chapter XVIII symptom rules (`IC-012`).
- **Evidence-tiered severity caps**: `direct` rules cap at `error`, `derived-from-principle` at `warn`, and `institutional-configuration` at `info`, enforced by load-time citation guards.
- **No hardcoded catalog tables**: `IC-003` `pairs` and `IC-005` `correspondence` ship empty and self-report in `skipped` until populated with your hospital's licensed catalog edition.

## Try This First After Install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Bundled sample: `samples/quickstart/input/IC-001-unsafe.json`.

## Install & Configure

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

Plugin-level keys: `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs`. See `docs/configuration.md` for rule-level tables and toggles.

## Security & Scope Boundaries

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []` — patient coding data never leaves your local machine and source files are never modified.
- **No catalog lookup or DRG/billing rulings**: Checks syntax and internal record relationships only; pair with `dsh-medrec-qc` for broader inpatient front-page logic QC.
