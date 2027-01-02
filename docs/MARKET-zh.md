# ICD 编码规则校验（dsh-icd-rule-check）

面向病案编码员与医院质控科的 DeepSeek Harness 纯本地只读核查插件。读取 JSON 或 YAML 格式的住院病案首页编码记录，依据随包规则库 `rules/icd-rule-check.yaml`（`IC-001`–`IC-012`）核对 ICD-10 与 ICD-9-CM-3 编码形态、重复编码、剑号/星号配对、主要诊断必填及 T80–T88 并发症另编码提示，输出精确到栏位的复核差异清单。

## 核心亮点

- **12 条分级编码核查规则**：覆盖 ICD-10 形态（`IC-001`，核对前自动剥离 `†`/`*`）、重复诊断（`IC-002`）、剑号/星号配对（`IC-003`）、主手术与主诊断分组对照（`IC-005`）、入院病情「无」不作主诊（`IC-006`）、ICD-9-CM-3 形态（`IC-007`）、主诊必填（`IC-009`）、T80–T88 另编码（`IC-011`）及第十八章症状体征提示（`IC-012`）。
- **三层证据分级与引文守卫**：`direct` 封顶 `error`、`derived-from-principle` 封顶 `warn`、`institutional-configuration` 封顶 `info`，加载期强制校验摘录长度与分级上限。
- **对照表出厂不硬编码**：`IC-003` 的 `pairs` 与 `IC-005` 的 `correspondence` 出厂为空并在 `skipped` 中明示，避免错版本目录误报。

## 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

默认样例：`samples/quickstart/input/IC-001-unsafe.json`。

## 安装与配置

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

插件级配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`。详见 `docs/configuration.md`。

## 安全边界与声明

- **纯本地只读**：`network: false`、`writes: []`、`external: []`，不联网、不调用外部模型、不上传病案数据、不修改原件。
- **不查编码目录与不作医保裁决**：仅核对编码形态与记录内部关系，不替代编码员决定主要诊断、合并编码或 DRG/DIP 分组；病案首页整体逻辑质控请配合 `dsh-medrec-qc` 使用。
