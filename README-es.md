# dsh-icd-rule-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,380** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-icd-rule-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-icd-rule-check` es un plugin local y de solo lectura para DeepSeek Harness (DSH) dirigido a codificadores médicos y equipos de control de calidad hospitalario. Lee una hoja de codificación de portada de historia clínica en JSON o YAML (diagnóstico principal/otros, procedimientos principales/otros y estado al ingreso) y evalúa `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) sobre formato ICD-10 e ICD-9-CM-3, duplicados, emparejamiento daga/asterisco, diagnóstico principal obligatorio y avisos de codificación secundaria T80–T88.

![Captura de tarjeta de herramienta dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## Inicio rápido

1. Instala el plugin:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
# O instala desde GitHub:
dsh plugin --profile <name> add github:PerryLink/dsh-icd-rule-check
```

2. Actívalo en tu parche de perfil (funciona de inmediato con `rules/icd-rule-check.yaml`):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta primero `pnpm run build` para generar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

Las entradas de ejemplo están en `samples/quickstart/input/` y el resultado esperado en `samples/quickstart/expected/result.json`. Desinstala con `dsh plugin --profile <name> remove dsh-icd-rule-check`.

## Capacidades principales

- **Doce reglas de codificación escalonadas**: cubre sintaxis ICD-10 (`IC-001`, retirando primero `†`/`*`), diagnósticos duplicados (`IC-002`), emparejamiento daga/asterisco (`IC-003`), correspondencia diagnóstico-procedimiento (`IC-005`), exclusión por estado al ingreso (`IC-006`), sintaxis ICD-9-CM-3 (`IC-007`), diagnóstico principal obligatorio (`IC-009`), avisos secundarios T80–T88 (`IC-011`) y reglas de síntomas del Capítulo XVIII (`IC-012`).
- **Topes de severidad por evidencia**: las reglas `direct` limitan a `error`, `derived-from-principle` a `warn` e `institutional-configuration` a `info`, validados al cargar.
- **Sin tablas de catálogo fijas**: `pairs` de `IC-003` y `correspondence` de `IC-005` vienen vacías y se reportan en `skipped` hasta cargarse con la edición local del hospital.
- **Salida de solo lectura no resolutiva**: nunca edita registros fuente, no consulta catálogos ni emite dictámenes de facturación o cumplimiento, e incluye `warnings` no fatales.

## Cómo funciona

El plugin procesa los campos de codificación clínica mediante el conjunto de reglas de tres niveles (`IC-001`–`IC-012`) en memoria pura, produciendo listas estructuradas `issues[]` y `skipped[]` para revisión del codificador.

![Flujo escalonado de dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `icd_rule_check` (acepta ruta absoluta `file` o `material` JSON/YAML en línea; tabla completa de 12 reglas y parámetros en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: se muestra directamente en la tarjeta de herramienta del host DSH sin slots de cliente ni comandos slash adicionales.

## Configuración

Las claves a nivel de plugin incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; las opciones de regla configuran `pairs` de `IC-003`, `correspondence` de `IC-005`, interruptores `IC-004`/`IC-010` y `flagCode` de `IC-006`. Consulta [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: plugin ESM local de solo lectura (`network: false`, `writes: []`); los registros médicos nunca salen del equipo y los archivos fuente no se modifican.
- **Sin consulta de catálogos ni codificación combinada**: valida solo sintaxis y relaciones internas del registro; no verifica la existencia del código en un catálogo con licencia ni realiza agrupaciones DRG/DIP.
- **Alcance frente a `dsh-medrec-qc`**: se centra en sintaxis ICD y emparejamiento; combínalo con `dsh-medrec-qc` para controles lógicos más amplios de la portada clínica.

## Compatibilidad

- **Host y entorno**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` y `pnpm@11.7.0`.
- **Historial**: consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Tablas de catálogo hospitalario**: copia `rules/icd-rule-check.yaml`, completa `pairs` de `IC-003` y `correspondence` de `IC-005` según la edición clínica local, o adapta la regex de `IC-001`, y cárgala con `rulesFile`.
- **Interruptores opcionales**: activa `IC-004` (`flagAsteriskUse`) o `IC-010` (`requireNames`) según la política local.

## Preguntas frecuentes

**¿Los marcadores `†` o `*` (p. ej. `A18.1†`) causan errores de formato en `IC-001`?**
No. `IC-001` elimina las marcas daga/asterisco antes de validar el patrón ICD-10.

**¿Por qué `IC-003` e `IC-005` no informan hallazgos por defecto?**
Sus tablas `pairs` y `correspondence` vienen vacías y se listan en `skipped` para que comprobaciones sin configurar no parezcan aprobadas. Complétalas con tu catálogo local para activarlas.

**¿Se suben o modifican los registros de codificación de pacientes?**
No. Todas las comprobaciones se ejecutan localmente en memoria sin red ni escrituras.

## Ecosistema e interoperabilidad

Forma parte de la familia de plugins DeepSeek Harness de [PerryLink](https://github.com/PerryLink), combinable con `dsh-medrec-qc` y `dsh-nurse-record-check`. Explora los 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta verificación de tipos, pruebas Vitest, guardas de citas (`check:citations`), sincronización de README, verificación autocontenida y comprobación de lockfile. Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
