# Screenshot Storyboard — `dsh-icd-rule-check`

## Existing Verified Assets (Preserve Untouched)

- `docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png`: Tool card output for `icd_rule_check`.
- `docs/assets/quickstart.png`: Quickstart sample run against `samples/quickstart/input/IC-001-unsafe.json`.
- `docs/assets/dsh-icd-rule-check-flow-v5-light.svg`: Tiered ICD coding audit workflow diagram.

## Capture Plan for Future Refresh (1440x900, Sanitized)

1. **Quickstart Tool Card (`1440x900`)**: Run `icd_rule_check` on `samples/quickstart/input/IC-001-unsafe.json`; show tiered `error`/`warn`/`info` findings and explicit `skipped` entries for unconfigured `IC-003`/`IC-005`.
2. **Dagger/Asterisk Pairing (`IC-003`)**: Show custom `rulesFile` supplying hospital-licensed `pairs` to flag an unpaired dagger/asterisk coding row.
3. **Medical QC Trio**: Show `dsh-icd-rule-check` alongside `dsh-medrec-qc` and `dsh-nurse-record-check` in one profile.
