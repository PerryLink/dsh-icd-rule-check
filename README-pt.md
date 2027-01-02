# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline

## Visão geral

`dsh-icd-rule-check` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH) voltado a codificadores médicos e equipes de controle de qualidade hospitalar. Lê uma folha de codificação de capa de prontuário em JSON ou YAML e avalia `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) quanto à sintaxe ICD-10 e ICD-9-CM-3, duplicidades, pareamento adaga/asterisco, diagnóstico principal obrigatório e indicações de codificação secundária T80–T88.

![Cartão de ferramenta dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. Ative no patch de perfil (usa `rules/icd-rule-check.yaml` por padrão):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. Verifique o registro e execute a amostra incluída (rode `pnpm run build` antes para gerar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

Entradas de amostra em `samples/quickstart/input/` (`IC-001-unsafe.json`) e saída esperada em `samples/quickstart/expected/result.json`. Desinstalar: `dsh plugin --profile <name> remove dsh-icd-rule-check`.

## Principais recursos

- **Doze regras hierarquizadas de codificação**: Sintaxe ICD-10 (`IC-001`, removendo `†`/`*` antes da checagem), diagnósticos duplicados (`IC-002`), pares adaga/asterisco (`IC-003`), correspondência diagnóstico-procedimento (`IC-005`), exclusão por condição na admissão (`IC-006`), sintaxe ICD-9-CM-3 (`IC-007`), diagnóstico principal obrigatório (`IC-009`), T80–T88 (`IC-011`) e Capítulo XVIII (`IC-012`).
- **Tetos de severidade por evidência**: `direct` até `error`, `derived-from-principle` até `warn` e `institutional-configuration` até `info`, validados na carga.
- **Sem tabelas de catálogo fixas**: `pairs` (`IC-003`) e `correspondence` (`IC-005`) vêm vazios e entram em `skipped` até serem preenchidos com o catálogo do hospital.
- **Saída somente leitura e não adjudicativa**: Nunca altera originais nem emite pareceres de faturamento/DRG.

## Como funciona

Avalia os campos em memória com o motor de 3 camadas (`IC-001`–`IC-012`), produzindo listas estruturadas `issues[]` e `skipped[]`.

![Fluxo hierarquizado dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramenta**: `icd_rule_check` (aceita caminho absoluto `file` ou `material` JSON/YAML; detalhes em [docs/configuration.md](docs/configuration.md)).
- **UI**: Renderiza diretamente no cartão padrão do DSH sem slots ou comandos slash extras.

## Configuração

As chaves de plugin são `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; em nível de regra suporta `pairs` (`IC-003`), `correspondence` (`IC-005`) e chaves `IC-004`/`IC-010`. Veja [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM local somente leitura (`network: false`, `writes: []`); dados clínicos nunca deixam o dispositivo.
- **Sem consulta a catálogo ou codificação combinada**: Verifica apenas sintaxe e relações internas, sem decisões DRG/DIP.
- **Escopo vs. `dsh-medrec-qc`**: Foca em sintaxe e pareamento ICD; combine com `dsh-medrec-qc` para controle lógico completo da capa do prontuário.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` e `pnpm@11.28.5`.
- **Histórico**: Veja [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Tabelas do hospital**: Copie `rules/icd-rule-check.yaml`, preencha `pairs` (`IC-003`) e `correspondence` (`IC-005`) e carregue via `rulesFile`.
- **Regras opcionais**: Ative `IC-004` (`flagAsteriskUse`) ou `IC-010` (`requireNames`) conforme a política local.

## FAQ

**Marcadores `†` ou `*` (ex.: `A18.1†`) causam erro de formato na `IC-001`?**
Não. `IC-001` remove `†` e `*` antes de validar o padrão ICD-10.

**Por que `IC-003` e `IC-005` não apontam nada de fábrica?**
Suas tabelas `pairs` e `correspondence` vêm vazias e se reportam em `skipped` até serem preenchidas com o catálogo local.

**Os registros de pacientes são enviados ou modificados?**
Não. Tudo roda localmente em memória sem rede nem gravação.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da PerryLink, combinando-se com `dsh-medrec-qc` e `dsh-nurse-record-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
