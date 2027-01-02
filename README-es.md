# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión

## Descripción general

`dsh-icd-rule-check` es un plugin local, sin conexión y de solo lectura para DeepSeek Harness (DSH) orientado a codificadores clínicos y equipos de control de calidad hospitalario. Lee una hoja de codificación de portada de historia clínica en JSON o YAML y evalúa `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) para verificar sintaxis ICD-10 e ICD-9-CM-3, duplicados, emparejamiento daga/asterisco, diagnóstico principal obligatorio e indicios de codificación secundaria T80–T88.

![Tarjeta de herramienta dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## Inicio rápido

1. Instala el plugin:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. Habilítalo en tu perfil (usa `rules/icd-rule-check.yaml` por defecto):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta `pnpm run build` primero para generar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

Las entradas de ejemplo están en `samples/quickstart/input/` (`IC-001-unsafe.json`) y la salida esperada en `samples/quickstart/expected/result.json`. Desinstalar: `dsh plugin --profile <name> remove dsh-icd-rule-check`.

## Capacidades principales

- **Doce reglas escalonadas de codificación**: Sintaxis ICD-10 (`IC-001`, retirando `†`/`*` antes de validar), diagnósticos duplicados (`IC-002`), pares daga/asterisco (`IC-003`), correspondencia diagnóstico-procedimiento (`IC-005`), exclusión por condición de ingreso (`IC-006`), sintaxis ICD-9-CM-3 (`IC-007`), diagnóstico principal obligatorio (`IC-009`), T80–T88 (`IC-011`) y Capítulo XVIII (`IC-012`).
- **Topes de severidad por evidencia**: `direct` llega hasta `error`, `derived-from-principle` hasta `warn` e `institutional-configuration` hasta `info`, validados por guardias de citas en carga.
- **Sin catálogos codificados en duro**: `pairs` (`IC-003`) y `correspondence` (`IC-005`) vienen vacíos y se reportan en `skipped` hasta configurarlos con el catálogo del hospital.
- **Salida de solo lectura y no adjudicativa**: Nunca modifica archivos ni realiza búsquedas de catálogo o dictámenes DRG/facturación.

## Cómo funciona

Evalúa los campos de codificación en memoria mediante el motor de 3 niveles (`IC-001`–`IC-012`), devolviendo `issues[]` y `skipped[]` estructurados.

![Flujo escalonado dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `icd_rule_check` (acepta ruta absoluta `file` o `material` JSON/YAML; tabla completa en [docs/configuration.md](docs/configuration.md)).
- **UI**: Se muestra mediante la tarjeta estándar de DSH sin slots ni comandos slash adicionales.

## Configuración

Las claves de plugin son `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; a nivel de regla admite `pairs` (`IC-003`), `correspondence` (`IC-005`) e interruptores `IC-004`/`IC-010`. Ver [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Plugin ESM local de solo lectura (`network: false`, `writes: []`); los registros médicos nunca salen del equipo.
- **Sin consulta de catálogo ni codificación combinada**: Valida sintaxis y relaciones internas únicamente, sin decisiones DRG/DIP.
- **Alcance frente a `dsh-medrec-qc`**: Se centra en sintaxis y pares ICD; combina con `dsh-medrec-qc` para control lógico integral de la portada.

## Compatibilidad

- **Host y entorno**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` y `pnpm@11.28.5`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Tablas del hospital**: Copia `rules/icd-rule-check.yaml`, completa `pairs` (`IC-003`) y `correspondence` (`IC-005`), y cárgalo mediante `rulesFile`.
- **Reglas opcionales**: Activa `IC-004` (`flagAsteriskUse`) o `IC-010` (`requireNames`) según la política local.

## FAQ

**¿Los símbolos `†` o `*` (p. ej. `A18.1†`) generan error de formato en `IC-001`?**
No. `IC-001` retira `†` y `*` antes de validar el patrón ICD-10.

**¿Por qué `IC-003` e `IC-005` no marcan nada de fábrica?**
Sus tablas `pairs` y `correspondence` vienen vacías y se reportan en `skipped` hasta poblarlas con tu catálogo local.

**¿Se suben o modifican los registros clínicos?**
No. Todo se ejecuta localmente en memoria sin red ni escritura.

## Ecosistema e interoperabilidad

Forma parte de la familia de plugins DeepSeek Harness de PerryLink y se integra con `dsh-medrec-qc` y `dsh-nurse-record-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE).
