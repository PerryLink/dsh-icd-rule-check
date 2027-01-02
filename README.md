# dsh-icd-rule-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,380**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-icd-rule-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-icd-rule-check` 是一款面向病案编码员与医院质控科的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的住院病案首页编码记录（主要诊断、其他诊断、主要/其他手术操作与入院病情代码），依据随包规则库 `rules/icd-rule-check.yaml`（`IC-001`–`IC-012`）逐项核对 ICD-10 与 ICD-9-CM-3 编码形态、重复编码、剑号/星号配对、主要诊断必填及 T80–T88 并发症另编码提示，输出精确到栏位的复核差异清单。

![dsh-icd-rule-check 工具卡片截图](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
# 或从 GitHub 安装：
dsh plugin --profile <name> add github:PerryLink/dsh-icd-rule-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/IC-001-unsafe.json`，零准备直接可测)*


2. 在 profile patch 中启用插件（默认即可运行，自动使用随包 `rules/icd-rule-check.yaml`）：

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. 验证插件已加载，并用仓库自带样例运行一次（需先执行 `pnpm run build` 生成 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

样例输入位于 `samples/quickstart/input/`，期望结果位于 `samples/quickstart/expected/result.json`。卸载请执行 `dsh plugin --profile <name> remove dsh-icd-rule-check`。

**首跑对话示例**：*「用 `dsh-icd-rule-check` 检查 `samples/quickstart/input/` 下的病案编码样例，列出命中的 ICD 规则与修正建议。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **十二条分级编码核查规则**：覆盖 ICD-10 形态（`IC-001`，核对前自动剥离 `†`/`*`）、重复诊断（`IC-002`）、剑号/星号成对（`IC-003`）、主要手术与主要诊断分组对照（`IC-005`）、入院病情「无」不作主诊（`IC-006`）、ICD-9-CM-3 形态（`IC-007`）、主要诊断必填（`IC-009`）、T80–T88 另编码（`IC-011`）及第十八章症状体征提示（`IC-012`）等。
- **三层严重级与逐字引文守卫**：`direct` 条款封顶 `error`、`derived-from-principle` 封顶 `warn`、`institutional-configuration` 封顶 `info`，加载期强制校验摘录长度与分级上限。
- **对照表出厂不硬编码**：`IC-003` 的 `pairs` 与 `IC-005` 的 `correspondence` 出厂均为空，未配置时明确记录在 `skipped` 中，避免使用错版本目录误报。
- **只读与非裁决输出**：原件永不修改，不查编码目录、不下合规或医保结算定性结论，并附带非致命读取提示 `warnings`。

## 工作原理

插件读取住院病案首页编码记录的各字段，经由三层依据分级规则引擎（`IC-001`–`IC-012`）逐条执行结构与形态比对，分别汇总至 `issues[]` 与 `skipped[]` 供编码员复核。

![dsh-icd-rule-check 分层核对流程](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## 命令、工具与界面

- **工具**：`icd_rule_check`（接受 `file` 绝对路径或 `material` 内联 JSON/YAML；完整 12 条规则与参数对照见 [配置与规则参考](docs/configuration.md)）。
- **界面**：不注册额外客户端 slot 或命令，结果直接通过 DSH 宿主工具卡片展示。

## 配置

插件级配置支持 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 与 `timeoutMs`；规则级支持配置本机构剑号↔星号 `pairs`、诊断→手术分组 `correspondence` 以及 `IC-004`/`IC-010` 开关。详见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## 安全边界、权限与已知限制

- **运行权限**：纯本地只读 ESM 插件，`network: false`、`writes: []`，不联网、不调用模型、不上传病案数据、不修改原件。
- **不查编码目录与不实现合并编码**：仅核对编码形态与记录内部关系，不校验编码是否存在于特定版本目录，也不替代编码员决定主要诊断、合并编码或医保 DRG/DIP 分组。
- **与 `dsh-medrec-qc` 的分工**：本插件聚焦编码形态与配对结构；病案首页整体逻辑质控请配合 `dsh-medrec-qc` 使用。

## 兼容性

- **宿主与运行时**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）、Node.js `^24.22.3 || >=26.13.1`、包管理器 `pnpm@11.7.0`。
- **变更记录**：版本演进与历史调整见 [CHANGELOG.md](CHANGELOG.md)。

## 扩展与进阶

- **加载本院编码对照表**：复制 `rules/icd-rule-check.yaml`，填入与本院临床版目录一致的 `IC-003` `pairs` 与 `IC-005` `correspondence`，或按本院扩展编码口径修改 `IC-001` 正则，再通过 `rulesFile` 加载。
- **按科室开启可选规则**：按需启用 `IC-004`（`flagAsteriskUse`）与 `IC-010`（`requireNames`），或调整 `IC-006` 的 `flagCode`。

## FAQ

**诊断编码带 `†` 或 `*`（如 `A18.1†`），会被 `IC-001` 报形式错误吗？**
不会。`IC-001` 在执行正则比对前会先剥离 `†` 与 `*` 标记，仅校验编码主体形态。

**`IC-003` 与 `IC-005` 没有报错，是否说明星剑号和主手术都完全匹配？**
不是。这两条规则的 `pairs` 与 `correspondence` 出厂均为空，未配置时会在 `skipped` 中明示未执行，填入本院对照表后才开始比对。

**插件会上传或修改我的病案记录吗？**
不会。插件为纯本地离线只读运行，所有核对在内存中完成，病案数据不离开本地设备。

## 生态与互操作

本插件属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，可与 `dsh-medrec-qc`、`dsh-nurse-record-check` 组成医疗文书质控组合。完整 99 个插件清单与状态见 [PerryLink 插件家族目录](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行类型检查、单元测试、引文守卫（`check:citations`）、README 同步校验、自包含校验与锁文件检查。本项目采用 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->
