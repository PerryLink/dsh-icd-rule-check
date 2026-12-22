# dsh-icd-rule-check 配置与规则参考

本文档列出 `dsh-icd-rule-check` 的全部插件配置键、12 条规则（`IC-001`–`IC-012`）、规则级参数与依据标准。

## 插件配置键

全部可调参数定义在 `src/config.ts` 的 Schemastery `Config` 中，可在 `cordis.yml` / profile patch 中覆盖。

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/icd-rule-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用条目会逐条记录在 `skipped` 中 |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则清单（`rules/icd-rule-check.yaml`）

| 规则 | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `IC-001` | 诊断编码符合 ICD-10 形式（先剥离 `†` / `*` 标记） | `error` | `direct` |
| `IC-002` | 诊断列表不重复列出同一编码 | `warn` | `derived-from-principle` |
| `IC-003` | 星号编码与对应的剑号编码在同一份记录中成对（需配置 `pairs`） | `error` | `direct` |
| `IC-004` | 诊断编码仍使用星号（`*`）形式（开关，默认关闭） | `info` | `institutional-configuration` |
| `IC-005` | 主要手术操作与主要诊断分组对应（需配置 `correspondence`） | `warn` | `direct` |
| `IC-006` | 入院病情为「无」的诊断不作为主要诊断 | `warn` | `derived-from-principle` |
| `IC-007` | 手术操作编码符合 ICD-9-CM-3 形式 | `error` | `direct` |
| `IC-008` | 主诉与诊断名称有可识别的字面呼应 | `info` | `derived-from-principle` |
| `IC-009` | 填写了主要诊断 | `error` | `direct` |
| `IC-010` | 诊断同时填写规范的诊断名称（开关，默认关闭） | `info` | `institutional-configuration` |
| `IC-011` | 主要诊断为 T80–T88 系列并发症时有其他诊断说明 | `error` | `direct` |
| `IC-012` | 第十八章症状体征在有明确诊断时不作为主要诊断 | `warn` | `derived-from-principle` |

## 规则级参数

| 规则与键 | 默认值 | 说明 |
|---|---|---|
| `IC-003` `pairs` | `[]` | 剑号↔星号对照表，形如 `[{ dagger, asterisk }]`；留空时进 `skipped` |
| `IC-005` `correspondence` | `[]` | 诊断→手术分组对照，形如 `[{ diagnosis: [I21], procedures: [36.06, 36.07] }]`；留空时进 `skipped` |
| `IC-004` `flagAsteriskUse` / `IC-010` `requireNames` | `false` | 按本机构目录与填报口径显式启用 |
| `IC-006` `flagCode` | `4` | 表示「无入院病情」的代码 |

## 依据标准与边界

- **工具名**：`icd_rule_check`（JSON/YAML，`file` 或 `material`）。
- **引用标准**：《住院病案首页数据填写质量规范（暂行）》（国卫办医发〔2016〕24 号）、WHO ICD-10 Volume 2（第二版，2004）、《疾病分类与代码》（GB/T 14396-2016）、《疾病分类与代码国家临床版 2.0》（国卫办医函〔2019〕371 号）、《医疗保障基金结算清单填写规范（试行）》（医保办发〔2020〕20 号）。
- **边界**：不内置编码目录、不查码、不实现合并编码规则，也不内置剑号/星号或诊断→手术对照数据。
