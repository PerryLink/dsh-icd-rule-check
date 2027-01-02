# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用ローカルプラグイン

## 概要

`dsh-icd-rule-check` は、診療情報管理士および病院品質管理部門向けの DeepSeek Harness（DSH）オフライン読み取り専用監査プラグインです。JSON または YAML 形式の入院診療録表紙コーディング記録を読み込み、`rules/icd-rule-check.yaml`（`IC-001`–`IC-012`）に基づいて ICD-10 / ICD-9-CM-3 コード形式、重複コード、剣印/星印（dagger/asterisk）ペア、主病名必須項目、T80–T88 合併症追加コードのヒントを検査します。

![dsh-icd-rule-check ツールカード](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## クイックスタート

1. プラグインをインストールします。

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. プロファイルパッチで有効化します（既定ルール `rules/icd-rule-check.yaml` を自動使用）。

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. 登録を確認し、同梱サンプルを実行します（先に `pnpm run build` で `lib/` を生成してください）。

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

サンプル入力は `samples/quickstart/input/`（`IC-001-unsafe.json` 等）、期待結果は `samples/quickstart/expected/result.json` にあります。アンインストール：`dsh plugin --profile <name> remove dsh-icd-rule-check`。

## 主な機能

- **12 の階層化コーディングルール**：ICD-10 形式（`IC-001`、検証前に `†`/`*` を除去）、重複診断（`IC-002`）、剣印/星印ペア（`IC-003`）、主手術と主診断の対応（`IC-005`）、入院時病態「無」の主病名除外（`IC-006`）、ICD-9-CM-3 形式（`IC-007`）、主病名必須（`IC-009`）、T80–T88 追加コード（`IC-011`）、第 18 章症状・徴候ヒント（`IC-012`）を網羅します。
- **根拠階層に基づく重大度上限**：`direct` は `error`、`derived-from-principle` は `warn`、`institutional-configuration` は `info` を上限とし、読み込み時に引用ガードで強制検証します。
- **対照表の非ハードコード**：`IC-003` の `pairs` と `IC-005` の `correspondence` は初期状態で空であり、未設定時は `skipped` に明示記録されます。
- **読み取り専用・非裁定出力**：元ファイルを変更せず、コードマスタ照会や DRG/請求判定は行いません。

## 動作の仕組み

メモリ上で 3 階層のルールエンジン（`IC-001`–`IC-012`）により構造・形式を照合し、`issues[]` と `skipped[]` を返却します。

![dsh-icd-rule-check 階層化チェックフロー](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## コマンド・ツール・UI

- **ツール**：`icd_rule_check`（`file` 絶対パスまたはインライン `material` JSON/YAML を受付。詳細は [docs/configuration.md](docs/configuration.md)）。
- **UI**：追加のクライアント slot やスラッシュコマンドは登録せず、DSH 標準ツールカードで表示します。

## 設定

プラグイン設定キーは `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs` です。ルール別設定として `IC-003` の `pairs`、`IC-005` の `correspondence`、`IC-004`/`IC-010` トグルをサポートします。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## セキュリティ境界・権限・制限事項

- **権限**：純ローカル読み取り専用 ESM プラグイン（`network: false`、`writes: []`）。患者コーディングデータは端末外へ送信されません。
- **コードマスタ照会・複合コード判定の非実施**：構文と記録内整合性のみを検査し、特定版マスタの存在確認や DRG/DIP 判定は行いません。
- **`dsh-medrec-qc` との役割分担**：本プラグインは ICD 構文とペアリングに特化しています。表紙全体の論理質控は `dsh-medrec-qc` と併用してください。

## 互換性

- **ホストとランタイム**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`、`pnpm@11.28.5`。
- **変更履歴**：[CHANGELOG.md](CHANGELOG.md) を参照してください。

## 拡張と応用

- **院内対照表の適用**：`rules/icd-rule-check.yaml` を複製して `IC-003` の `pairs` や `IC-005` の `correspondence` を設定し、`rulesFile` で指定します。
- **任意ルールの有効化**：必要に応じて `IC-004`（`flagAsteriskUse`）や `IC-010`（`requireNames`）を有効化できます。

## FAQ

**`†` や `*`（例：`A18.1†`）が付いた診断コードは `IC-001` で形式エラーになりますか？**
いいえ。`IC-001` は正規表現照合前に `†` と `*` を取り除いて本体形式のみを検証します。

**`IC-003` と `IC-005` が警告を出さないのは完全一致しているからですか？**
いいえ。`pairs` と `correspondence` は初期状態で空のため未設定時は `skipped` に記録されます。院内対照表を設定すると検査が有効になります。

**診療記録がアップロードされたり変更されたりしますか？**
いいえ。完全オフライン・読み取り専用でメモリ内のみで処理します。

## エコシステムと相互運用

PerryLink の DeepSeek Harness プラグインファミリーの一員であり、`dsh-medrec-qc` や `dsh-nurse-record-check` と組み合わせて利用できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
pnpm run build
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
