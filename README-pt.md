# dsh-icd-rule-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local somente leitura offline
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,380** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-icd-rule-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-icd-rule-check` é um plugin offline e somente leitura para DeepSeek Harness (DSH) voltado a codificadores médicos e equipes de qualidade hospitalar. Ele lê uma folha de codificação da capa do prontuário em JSON ou YAML (diagnóstico principal/outros, procedimentos principais/outros e condição na admissão) e avalia `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) quanto a formato ICD-10 e ICD-9-CM-3, duplicatas, pareamento adaga/asterisco, diagnóstico principal obrigatório e alertas de codificação secundária T80–T88.

![Captura do cartão de ferramenta dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
# Ou instale do GitHub:
dsh plugin --profile <name> add github:PerryLink/dsh-icd-rule-check
```

2. Ative no patch do perfil (funciona de imediato com `rules/icd-rule-check.yaml`):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. Verifique o registro e execute o exemplo incluído (execute `pnpm run build` primeiro para gerar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

As entradas de exemplo estão em `samples/quickstart/input/` e a saída esperada em `samples/quickstart/expected/result.json`. Desinstale via `dsh plugin --profile <name> remove dsh-icd-rule-check`.

## Capacidades principais

- **Doze regras de codificação em níveis**: cobre sintaxe ICD-10 (`IC-001`, removendo `†`/`*` antes), diagnósticos duplicados (`IC-002`), pareamento adaga/asterisco (`IC-003`), mapeamento diagnóstico-procedimento (`IC-005`), exclusão por condição de admissão (`IC-006`), sintaxe ICD-9-CM-3 (`IC-007`), diagnóstico principal obrigatório (`IC-009`), alertas secundários T80–T88 (`IC-011`) e regras de sintomas do Capítulo XVIII (`IC-012`).
- **Tetos de severidade por evidência**: regras `direct` limitam-se a `error`, `derived-from-principle` a `warn` e `institutional-configuration` a `info`, validados no carregamento.
- **Sem tabelas de catálogo fixas**: `pairs` de `IC-003` e `correspondence` de `IC-005` vêm vazias e aparecem em `skipped` até serem preenchidas com a edição clínica do hospital.
- **Saída somente leitura e não adjudicativa**: nunca edita registros originais, não consulta catálogos nem decide faturamento/DRG, e inclui `warnings` não fatais.

## Como funciona

O plugin mapeia os campos de codificação clínica através do conjunto de regras em três níveis (`IC-001`–`IC-012`) puramente em memória, produzindo listas estruturadas `issues[]` e `skipped[]` para revisão do codificador.

![Fluxo em níveis do dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramenta**: `icd_rule_check` (aceita caminho absoluto `file` ou `material` JSON/YAML inline; tabela completa de 12 regras e parâmetros em [docs/configuration.md](docs/configuration.md)).
- **Interface**: renderiza diretamente no cartão de ferramenta do host DSH, sem slots de cliente nem comandos slash extras.

## Configuração

As chaves de plugin incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; opções de regra configuram `pairs` de `IC-003`, `correspondence` de `IC-005`, chaves `IC-004`/`IC-010` e `flagCode` de `IC-006`. Veja [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: plugin ESM local somente leitura (`network: false`, `writes: []`); registros médicos nunca saem da máquina e arquivos fonte não são alterados.
- **Sem consulta a catálogo nem codificação combinada**: valida apenas sintaxe e relações internas do registro; não verifica se o código existe em catálogo licenciado nem realiza agrupamento DRG/DIP.
- **Escopo vs. `dsh-medrec-qc`**: foca na sintaxe ICD e pareamento; combine com `dsh-medrec-qc` para verificações lógicas mais amplas da capa do prontuário.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` e `pnpm@11.7.0`.
- **Histórico**: veja [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Tabelas de catálogo hospitalar**: copie `rules/icd-rule-check.yaml`, preencha `pairs` de `IC-003` e `correspondence` de `IC-005` conforme a edição clínica local, ou ajuste a regex de `IC-001`, e carregue via `rulesFile`.
- **Chaves opcionais**: ative `IC-004` (`flagAsteriskUse`) ou `IC-010` (`requireNames`) conforme a política local.

## Perguntas frequentes

**Marcadores `†` ou `*` (ex.: `A18.1†`) causam erro de formato em `IC-001`?**
Não. `IC-001` remove marcadores adaga/asterisco antes de validar o padrão ICD-10.

**Por que `IC-003` e `IC-005` não apontam achados por padrão?**
Suas tabelas `pairs` e `correspondence` vêm vazias e relatam-se em `skipped` para que verificações não configuradas nunca pareçam aprovadas. Preencha-as com o catálogo local para ativar.

**Os registros de codificação de pacientes são enviados ou modificados?**
Não. Todas as verificações rodam localmente em memória sem rede nem gravações.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da [PerryLink](https://github.com/PerryLink), combinando com `dsh-medrec-qc` e `dsh-nurse-record-check`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes Vitest, guardas de citação (`check:citations`), sincronização de README, verificação autocontida e checagem de lockfile. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
