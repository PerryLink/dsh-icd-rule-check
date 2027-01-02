# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Aperçu

`dsh-icd-rule-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule pour les codeurs médicaux et équipes qualité hospitalières. Il lit une fiche de codage de dossier d'hospitalisation (JSON ou YAML) et évalue `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) sur la syntaxe ICD-10 / ICD-9-CM-3, les doublons, l'appariement dague/astérisque, le diagnostic principal requis et les repères T80–T88.

![Carte outil dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. L'activer dans votre patch de profil (utilise `rules/icd-rule-check.yaml` par défaut) :

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. Vérifier l'enregistrement et exécuter l'exemple fourni (lancez `pnpm run build` d'abord pour générer `lib/`) :

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

Les entrées d'exemple se trouvent dans `samples/quickstart/input/` (`IC-001-unsafe.json`) et la sortie attendue dans `samples/quickstart/expected/result.json`. Désinstallation : `dsh plugin --profile <name> remove dsh-icd-rule-check`.

## Capacités principales

- **Douze règles hiérarchisées de codage** : Syntaxe ICD-10 (`IC-001`, supprimant `†`/`*` avant validation), doublons (`IC-002`), paires dague/astérisque (`IC-003`), correspondance diagnostic-acte (`IC-005`), exclusion condition d'admission (`IC-006`), syntaxe ICD-9-CM-3 (`IC-007`), diagnostic principal requis (`IC-009`), T80–T88 (`IC-011`) et Chapitre XVIII (`IC-012`).
- **Plafonds de sévérité par preuve** : `direct` plafonne à `error`, `derived-from-principle` à `warn` et `institutional-configuration` à `info`, vérifiés au chargement.
- **Aucune table catalogue codée en dur** : `pairs` (`IC-003`) et `correspondence` (`IC-005`) sont vides par défaut et figurent dans `skipped` jusqu'à configuration.
- **Sortie en lecture seule, non décisionnelle** : Ne modifie jamais les fichiers sources et n'effectue aucun arbitrage DRG/facturation.

## Fonctionnement

Évalue les champs de codage en mémoire via le moteur à 3 niveaux (`IC-001`–`IC-012`) et renvoie `issues[]` et `skipped[]`.

![Flux hiérarchisé dsh-icd-rule-check](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## Commandes, outils et interface

- **Outil** : `icd_rule_check` (accepte un chemin absolu `file` ou `material` JSON/YAML ; détails dans [docs/configuration.md](docs/configuration.md)).
- **UI** : Affiché via la carte outil standard DSH sans slot client ni commande slash supplémentaire.

## Configuration

Les clés de plugin sont `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` ; au niveau des règles, `pairs` (`IC-003`), `correspondence` (`IC-005`) et les options `IC-004`/`IC-010` sont configurables. Voir [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## Limites de sécurité, permissions et limitations connues

- **Permissions** : Plugin ESM local en lecture seule (`network: false`, `writes: []`) ; les dossiers patients ne quittent jamais l'appareil.
- **Aucune recherche catalogue ni codage combiné** : Contrôle uniquement syntaxe et cohérence interne, sans détermination DRG/DIP.
- **Périmètre face à `dsh-medrec-qc`** : Dédié à la syntaxe et aux paires ICD ; associer à `dsh-medrec-qc` pour la logique globale de la fiche d'hospitalisation.

## Compatibilité

- **Hôte et runtime** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1` et `pnpm@11.28.5`.
- **Historique** : Voir [CHANGELOG.md](CHANGELOG.md).

## Extensions et usage avancé

- **Tables locales de l'établissement** : Copiez `rules/icd-rule-check.yaml`, renseignez `pairs` (`IC-003`) et `correspondence` (`IC-005`), puis chargez via `rulesFile`.
- **Règles optionnelles** : Activez `IC-004` (`flagAsteriskUse`) ou `IC-010` (`requireNames`) selon la politique locale.

## FAQ

**Les marqueurs `†` ou `*` (ex. `A18.1†`) provoquent-ils une erreur `IC-001` ?**
Non. `IC-001` retire `†` et `*` avant de valider le motif ICD-10.

**Pourquoi `IC-003` et `IC-005` ne signalent-elles rien par défaut ?**
Leurs tables `pairs` et `correspondence` sont livrées vides et apparaissent dans `skipped` jusqu'à configuration.

**Les dossiers patients sont-ils envoyés ou modifiés ?**
Non. Tout s'exécute localement en mémoire sans réseau ni écriture.

## Écosystème et interopérabilité

Membre de la famille de plugins DeepSeek Harness de PerryLink, complémentaire à `dsh-medrec-qc` et `dsh-nurse-record-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run build
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
