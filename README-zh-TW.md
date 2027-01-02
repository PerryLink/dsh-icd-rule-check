# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 軸1 執行隔離：Plugin Local-Only · 軸2 端到端資料邊界：`Egress: Unknown (Host-Managed)`

## 簡介

`dsh-icd-rule-check` 是一款面向病案編碼員與醫院質控科的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的住院病案首頁編碼紀錄（主要診斷、其他診斷、主要/其他手術操作與入院病情代碼），依據隨包規則庫 `rules/icd-rule-check.yaml`（`IC-001`–`IC-012`）逐項核對 ICD-10 與 ICD-9-CM-3 編碼形態、重複編碼、劍號/星號配對、主要診斷必填及 T80–T88 併發症另編碼提示，輸出精確到欄位的覆核差異清單。

![dsh-icd-rule-check 工具卡片截圖](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. 在 profile patch 中啟用外掛（預設自動使用隨包 `rules/icd-rule-check.yaml`）：

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. 驗證外掛已載入，並執行隨包範例（需先執行 `pnpm run build` 產生 `lib/`）：

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

範例輸入位於 `samples/quickstart/input/`（如 `IC-001-unsafe.json`），期望結果位於 `samples/quickstart/expected/result.json`。解除安裝請執行 `dsh plugin --profile <name> remove dsh-icd-rule-check`。

## 核心能力

- **十二條分級編碼核查規則**：涵蓋 ICD-10 形態（`IC-001`，核對前自動剝離 `†`/`*`）、重複診斷（`IC-002`）、劍號/星號成對（`IC-003`）、主要手術與主要診斷分組對照（`IC-005`）、入院病情「無」不作主診（`IC-006`）、ICD-9-CM-3 形態（`IC-007`）、主要診斷必填（`IC-009`）、T80–T88 另編碼（`IC-011`）及第十八章症狀體徵提示（`IC-012`）等。
- **三層嚴重級與逐字引文守衛**：`direct` 條款封頂 `error`、`derived-from-principle` 封頂 `warn`、`institutional-configuration` 封頂 `info`，載入期強制校驗摘錄長度與分級上限。
- **對照表出廠不硬編碼**：`IC-003` 的 `pairs` 與 `IC-005` 的 `correspondence` 出廠均為空，未設定時明確記錄在 `skipped` 中，避免使用錯版本目錄誤報。
- **唯讀與非裁決輸出**：原件永不修改，不查編碼目錄、不下合規或醫保結算定性結論，並附帶非致命讀取提示 `warnings`。

## 工作原理

外掛讀取住院病案首頁編碼紀錄的各欄位，經由三層依據分級規則引擎（`IC-001`–`IC-012`）逐條執行結構與形態比對，分別彙總至 `issues[]` 與 `skipped[]` 供編碼員覆核。

![dsh-icd-rule-check 分層核對流程](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## 命令、工具與介面

- **工具**：`icd_rule_check`（接受 `file` 絕對路徑或 `material` 內聯 JSON/YAML；完整 12 條規則與參數對照見 [配置與規則參考](docs/configuration.md)）。
- **介面**：不註冊額外用戶端 slot 或命令，結果直接透過 DSH 宿主工具卡片展示。

## 配置

外掛級設定支援 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 與 `timeoutMs`；規則級支援設定本機構劍號↔星號 `pairs`、診斷→手術分組 `correspondence` 以及 `IC-004`/`IC-010` 開關。詳見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## 安全邊界、權限與已知限制

- **執行權限**：純本地唯讀 ESM 外掛，`network: false`、`writes: []`，不連網、不呼叫模型、不上傳病案資料、不修改原件。
- **不查編碼目錄與不實作合併編碼**：僅核對編碼形態與紀錄內部關係，不校驗編碼是否存在於特定版本目錄，也不替代編碼員決定主要診斷、合併編碼或 DRG/DIP 分組。
- **與 `dsh-medrec-qc` 的分工**：本外掛聚焦編碼形態與配對結構；病案首頁整體邏輯質控請配合 `dsh-medrec-qc` 使用。

## 相容性

- **宿主與執行環境**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）、Node.js `^24.22.3 || >=26.13.1`、套件管理器 `pnpm@11.28.5`。
- **變更紀錄**：版本演進與歷史調整見 [CHANGELOG.md](CHANGELOG.md)。

## 擴展與進階

- **載入本院編碼對照表**：複製 `rules/icd-rule-check.yaml`，填入與本院臨床版目錄一致的 `IC-003` `pairs` 與 `IC-005` `correspondence`，或按本院擴展編碼口徑修改 `IC-001` 正規表示式，再透過 `rulesFile` 載入。
- **按科室開啟可選規則**：按需啟用 `IC-004`（`flagAsteriskUse`）與 `IC-010`（`requireNames`），或調整 `IC-006` 的 `flagCode`。

## FAQ

**診斷編碼帶 `†` 或 `*`（如 `A18.1†`），會被 `IC-001` 報形式錯誤嗎？**
不會。`IC-001` 在執行正則比對前會先剝離 `†` 與 `*` 標記，僅校驗編碼主體形態。

**`IC-003` 與 `IC-005` 沒有報錯，是否說明星劍號和主手術都完全符合？**
不是。這兩條規則的 `pairs` 與 `correspondence` 出廠均為空，未設定時會在 `skipped` 中明示未執行，填入本院對照表後才開始比對。

**外掛會上傳或修改我的病案紀錄嗎？**
不會。外掛為純本地離線唯讀執行，所有核對在記憶體中完成，病案資料不離開本地裝置。

## 生態與互操作

本外掛屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-medrec-qc`、`dsh-nurse-record-check` 組成醫療文書質控組合。完整清單與狀態見 [PerryLink 外掛家族目錄](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行型別檢查、單元測試、引文守衛（`check:citations`）、README 同步校驗、自包含校驗與鎖檔案檢查。本專案採用 [Apache-2.0](LICENSE) 授權條款。
