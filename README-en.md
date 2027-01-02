# dsh-icd-rule-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,380** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-icd-rule-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-icd-rule-check` is an offline, read-only DeepSeek Harness (DSH) plugin for medical coders and hospital QA teams. It reads a JSON or YAML inpatient medical-record front-page coding sheet (principal/other diagnoses, principal/other procedures, and admission condition) and evaluates `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) for ICD-10 and ICD-9-CM-3 format, duplicates, dagger/asterisk pairing, required principal diagnosis, and T80–T88 complication secondary-coding cues.

![dsh-icd-rule-check tool card screenshot](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
# Or install from GitHub:
dsh plugin --profile <name> add github:PerryLink/dsh-icd-rule-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/IC-001-unsafe.json`)*


2. Enable it in your profile patch (works out of the box with `rules/icd-rule-check.yaml`):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. Verify registration and run the bundled sample (run `pnpm run build` first to emit `lib/`):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

Sample inputs live in `samples/quickstart/input/` and expected output in `samples/quickstart/expected/result.json`. Uninstall via `dsh plugin --profile <name> remove dsh-icd-rule-check`.

**First-run chat prompt:** *"Check the bundled coding fixture under `samples/quickstart/input/` with `dsh-icd-rule-check` and list triggered ICD rule findings."*

## Core Capabilities

- **Twelve tiered coding rules**: Covers ICD-10 syntax (`IC-001`, stripping `†`/`*` markers first), duplicate diagnoses (`IC-002`), dagger/asterisk pairing (`IC-003`), diagnosis-to-procedure mapping (`IC-005`), admission-condition exclusion (`IC-006`), ICD-9-CM-3 syntax (`IC-007`), required principal diagnosis (`IC-009`), T80–T88 secondary-code cues (`IC-011`), and Chapter XVIII symptom rules (`IC-012`).
- **Evidence-tiered severity caps**: `direct` rules cap at `error`, `derived-from-principle` at `warn`, and `institutional-configuration` at `info`, enforced by load-time citation guards.
- **No hardcoded catalog tables**: `IC-003` `pairs` and `IC-005` `correspondence` ship empty and self-report in `skipped` until populated with your hospital's licensed catalog edition.
- **Read-only, non-adjudicative output**: Never edits source records, never performs catalog lookups or compliance rulings, and includes non-fatal parse `warnings`.

## How It Works

The plugin maps coding record fields through the three-tier ruleset (`IC-001`–`IC-012`) in pure memory, producing structured `issues[]` and `skipped[]` lists for coder review.

![dsh-icd-rule-check tiered flow](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## Commands, Tools & UI

- **Tool**: `icd_rule_check` (accepts `file` absolute path or inline `material` JSON/YAML; full 12-rule table and parameters in [docs/configuration.md](docs/configuration.md)).
- **UI**: Renders directly via the DSH host tool card with no extra client slots or slash commands.

## Configuration

Plugin-level keys include `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs`; rule-level options configure `IC-003` `pairs`, `IC-005` `correspondence`, `IC-004`/`IC-010` toggles, and `IC-006` `flagCode`. See [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Purely local, read-only ESM plugin (`network: false`, `writes: []`); medical records never leave your machine and source files are never modified.
- **No Code-Catalog Lookup or Combination Coding**: Validates syntax and internal record relationships only—does not verify whether a code exists in a licensed catalog, implement combination coding, or make billing/DRG determinations.
- **Scope vs. `dsh-medrec-qc`**: Focuses on ICD coding syntax and pairing; pair with `dsh-medrec-qc` for broader inpatient front-page logic checks.

## Compatibility

- **Host & Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `>=24.9.0 <25 || >=26.13.1`, and `pnpm@11.7.0`.
- **History**: See [CHANGELOG.md](CHANGELOG.md).

## Extensions & Advanced Usage

- **Hospital Catalog Tables**: Copy `rules/icd-rule-check.yaml`, populate `IC-003` `pairs` and `IC-005` `correspondence` to match your hospital's clinical edition, or adapt the `IC-001` regex, then load via `rulesFile`.
- **Optional Rule Toggles**: Enable `IC-004` (`flagAsteriskUse`) or `IC-010` (`requireNames`) per local reporting policy.

## FAQ

**Will `†` or `*` markers (e.g., `A18.1†`) cause `IC-001` format errors?**
No. `IC-001` strips dagger/asterisk markers before validating the ICD-10 syntax pattern.

**Why don't `IC-003` and `IC-005` flag anything out of the box?**
Their `pairs` and `correspondence` tables ship empty and self-report under `skipped` so unconfigured checks never look like passes. Populate them from your local catalog to activate comparison.

**Are patient coding records uploaded or modified?**
No. All checks run locally in memory with zero network access and zero writes.

## Ecosystem & Interoperability

Part of the [PerryLink](https://github.com/PerryLink) DeepSeek Harness plugin family, pairing with `dsh-medrec-qc` and `dsh-nurse-record-check`. Browse all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs type-checking, Vitest tests, citation guards (`check:citations`), README sync checks, self-contained verification, and lockfile checks. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
