# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Локальный офлайн-плагин только для чтения

## Обзор

`dsh-icd-rule-check` — локальный офлайн-плагин только для чтения для DeepSeek Harness (DSH), предназначенный для медицинских кодировщиков и отделов контроля качества стационаров. Он читает JSON- или YAML-карту кодирования титульного листа истории болезни и применяет правила `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) для проверки синтаксиса ICD-10 и ICD-9-CM-3, дубликатов, пар «крест/звёздочка» (dagger/asterisk), обязательности основного диагноза и подсказок по дополнительному кодированию T80–T88.

![Карточка инструмента dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## Быстрый старт

1. Установите плагин:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. Включите в патче профиля (по умолчанию используется `rules/icd-rule-check.yaml`):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. Проверьте регистрацию и запустите пример (предварительно выполните `pnpm run build` для сборки `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

Примеры входов находятся в `samples/quickstart/input/` (`IC-001-unsafe.json`), ожидаемый результат — в `samples/quickstart/expected/result.json`. Удаление: `dsh plugin --profile <name> remove dsh-icd-rule-check`.

## Основные возможности

- **Двенадцать многоуровневых правил кодирования**: Синтаксис ICD-10 (`IC-001`, с предварительным снятием `†`/`*`), дубликаты диагнозов (`IC-002`), пары крест/звёздочка (`IC-003`), соответствие диагноза и операции (`IC-005`), исключение по состоянию при поступлении (`IC-006`), синтаксис ICD-9-CM-3 (`IC-007`), обязательный основной диагноз (`IC-009`), T80–T88 (`IC-011`) и Глава XVIII (`IC-012`).
- **Ограничения серьёзности по уровню обоснования**: `direct` до `error`, `derived-from-principle` до `warn`, `institutional-configuration` до `info` с проверкой цитат при загрузке.
- **Без зашитых справочников**: Таблицы `pairs` (`IC-003`) и `correspondence` (`IC-005`) по умолчанию пусты и явно указываются в `skipped` до настройки.
- **Только чтение без экспертных заключений**: Не изменяет исходные файлы и не выносит решений по DRG или страховым расчётам.

## Как это работает

Проверяет поля кодирования в памяти трёхуровневым движком правил (`IC-001`–`IC-012`) и возвращает структурированные списки `issues[]` и `skipped[]`.

![Схема многоуровневой проверки dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## Команды, инструменты и интерфейс

- **Инструмент**: `icd_rule_check` (принимает абсолютный путь `file` или встроенный `material` JSON/YAML; подробности в [docs/configuration.md](docs/configuration.md)).
- **UI**: Отображается через стандартную карточку DSH без дополнительных слотов или слэш-команд.

## Конфигурация

Ключи плагина: `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` и `timeoutMs`; на уровне правил настраиваются `pairs` (`IC-003`), `correspondence` (`IC-005`) и переключатели `IC-004`/`IC-010`. См. [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## Границы безопасности, права и известные ограничения

- **Права**: Локальный ESM-плагин только для чтения (`network: false`, `writes: []`); медицинские данные не покидают устройство.
- **Без поиска по каталогу и комбинированного кодирования**: Проверяет только синтаксис и внутренние связи записи, без классификации DRG/DIP.
- **Разделение с `dsh-medrec-qc`**: Фокусируется на синтаксисе и парах ICD; для общей логики титульного листа используйте совместно с `dsh-medrec-qc`.

## Совместимость

- **Хост и среда**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` и `pnpm@11.28.5`.
- **История**: См. [CHANGELOG.md](CHANGELOG.md).

## Расширения и продвинутое использование

- **Локальные таблицы стационара**: Скопируйте `rules/icd-rule-check.yaml`, заполните `pairs` (`IC-003`) и `correspondence` (`IC-005`) и подключите через `rulesFile`.
- **Опциональные правила**: Включайте `IC-004` (`flagAsteriskUse`) или `IC-010` (`requireNames`) по регламенту учреждения.

## FAQ

**Вызовут ли знаки `†` или `*` (например, `A18.1†`) ошибку формата `IC-001`?**
Нет. `IC-001` удаляет `†` и `*` перед проверкой шаблона ICD-10.

**Почему `IC-003` и `IC-005` ничего не отмечают из коробки?**
Таблицы `pairs` и `correspondence` поставляются пустыми и явно фиксируются в `skipped` до заполнения локальными справочниками.

**Загружаются ли или изменяются медицинские записи?**
Нет. Всё выполняется локально в памяти без сети и записи на диск.

## Экосистема и совместимость с другими плагинами

Входит в семейство плагинов DeepSeek Harness от PerryLink и сочетается с `dsh-medrec-qc` и `dsh-nurse-record-check`. Полный каталог см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

```sh
pnpm install
pnpm run build
pnpm run check
```

Лицензия [Apache-2.0](LICENSE).
