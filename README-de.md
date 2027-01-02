# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)

## Überblick

`dsh-icd-rule-check` ist ein lokales, offline arbeitendes Nur-Lese-Plugin für DeepSeek Harness (DSH) für medizinische Kodierer und Krankenhaus-QM-Teams. Es liest ein stationäres Kodierblatt im JSON- oder YAML-Format und prüft `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) auf ICD-10- und ICD-9-CM-3-Syntax, Dubletten, Kreuz/Stern-Paare, erforderliche Hauptdiagnose und Hinweise zur Sekundärkodierung bei T80–T88.

![dsh-icd-rule-check Tool-Karte](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. Im Profil-Patch aktivieren (verwendet standardmäßig `rules/icd-rule-check.yaml`):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. Registrierung prüfen und Beispiel ausführen (zuvor `pnpm run build` ausführen):

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

Beispieleingaben liegen in `samples/quickstart/input/` (`IC-001-unsafe.json`), erwartete Ausgaben in `samples/quickstart/expected/result.json`. Deinstallation: `dsh plugin --profile <name> remove dsh-icd-rule-check`.

## Kernfunktionen

- **Zwölf abgestufte Kodierregeln**: ICD-10-Syntax (`IC-001`, entfernt `†`/`*` vor der Prüfung), Dubletten (`IC-002`), Kreuz/Stern-Paare (`IC-003`), Diagnose-Prozedur-Zuordnung (`IC-005`), Aufnahmestatus-Ausschluss (`IC-006`), ICD-9-CM-3-Syntax (`IC-007`), Pflicht-Hauptdiagnose (`IC-009`), T80–T88 (`IC-011`) und Kapitel XVIII (`IC-012`).
- **Nachweisgestützte Schweregradgrenzen**: `direct` maximal `error`, `derived-from-principle` maximal `warn`, `institutional-configuration` maximal `info`.
- **Keine fest einprogrammierten Katalogtabellen**: `pairs` (`IC-003`) und `correspondence` (`IC-005`) sind ab Werk leer und erscheinen bis zur Konfiguration unter `skipped`.
- **Nur-Lese- & Nicht-Entscheidungs-Ausgabe**: Ändert keine Quelldateien und trifft keine DRG-/Abrechnungsentscheidungen.

## Funktionsweise

Prüft die Kodierfelder rein im Arbeitsspeicher mit der 3-stufigen Regel-Engine (`IC-001`–`IC-012`) und liefert strukturierte `issues[]` und `skipped[]`.

![Abgestufter Ablauf dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## Befehle, Tools & UI

- **Tool**: `icd_rule_check` (akzeptiert absoluten Pfad `file` oder Inline-`material` JSON/YAML; Details in [docs/configuration.md](docs/configuration.md)).
- **UI**: Darstellung über die Standard-DSH-Tool-Karte ohne zusätzliche Client-Slots oder Slash-Befehle.

## Konfiguration

Plugin-Schlüssel sind `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs`; auf Regelebene lassen sich `pairs` (`IC-003`), `correspondence` (`IC-005`) sowie `IC-004`/`IC-010` konfigurieren. Siehe [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Lokales Nur-Lese-ESM-Plugin (`network: false`, `writes: []`); Patientendaten verlassen das Gerät nie.
- **Keine Katalogabfrage & keine Kombinationskodierung**: Prüft nur Syntax und interne Beziehungen, keine DRG-/DIP-Eingruppierung.
- **Abgrenzung zu `dsh-medrec-qc`**: Fokus auf ICD-Syntax und Paarung; für übergreifende Deckblatt-Logik mit `dsh-medrec-qc` kombinieren.

## Kompatibilität

- **Host & Laufzeit**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` und `pnpm@11.28.5`.
- **Historie**: Siehe [CHANGELOG.md](CHANGELOG.md).

## Erweiterungen & fortgeschrittene Nutzung

- **Krankenhaus-Katalogtabellen**: `rules/icd-rule-check.yaml` kopieren, `pairs` (`IC-003`) und `correspondence` (`IC-005`) befüllen und über `rulesFile` laden.
- **Optionale Regeln**: `IC-004` (`flagAsteriskUse`) oder `IC-010` (`requireNames`) nach Bedarf aktivieren.

## FAQ

**Lösen `†`- oder `*`-Zeichen (z. B. `A18.1†`) Formatfehler in `IC-001` aus?**
Nein. `IC-001` entfernt `†` und `*` vor der ICD-10-Musterprüfung.

**Warum melden `IC-003` und `IC-005` standardmäßig nichts?**
`pairs` und `correspondence` sind ab Werk leer und melden sich explizit als `skipped`, bis lokale Tabellen gepflegt werden.

**Werden Patientendaten hochgeladen oder verändert?**
Nein. Alle Prüfungen laufen lokal im Arbeitsspeicher ohne Netzwerk oder Schreibzugriff.

## Ökosystem & Interoperabilität

Teil der PerryLink-Plugin-Familie für DeepSeek Harness, kombinierbar mit `dsh-medrec-qc` und `dsh-nurse-record-check`. Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run build
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
