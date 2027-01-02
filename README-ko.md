# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 오프라인 읽기 전용 로컬 플러그인

## 개요

`dsh-icd-rule-check`는 의무기록 코더와 병원 질 관리팀을 위한 DeepSeek Harness(DSH) 오프라인 읽기 전용 점검 플러그인입니다. JSON 또는 YAML 형식의 입원 의무기록 표지 코딩 자료를 읽어 기본 규칙 `rules/icd-rule-check.yaml`(`IC-001`–`IC-012`)으로 ICD-10 및 ICD-9-CM-3 코드 형식, 중복 진단, 검표/별표(dagger/asterisk) 쌍, 주진단 필수 여부, T80–T88 합병증 추가 코딩 안내를 검사합니다.

![dsh-icd-rule-check 도구 카드](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## 빠른 시작

1. 플러그인을 설치합니다.

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. 프로파일 패치에서 활성화합니다(기본 규칙 `rules/icd-rule-check.yaml` 자동 사용).

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. 등록을 확인하고 샘플을 실행합니다(먼저 `pnpm run build`로 `lib/` 생성 필요).

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

샘플 입력은 `samples/quickstart/input/`(`IC-001-unsafe.json` 등), 예상 결과는 `samples/quickstart/expected/result.json`에 있습니다. 제거: `dsh plugin --profile <name> remove dsh-icd-rule-check`.

## 핵심 기능

- **12개 계층화 코딩 규칙**: ICD-10 형식(`IC-001`, 검증 전 `†`/`*` 제거), 중복 진단(`IC-002`), 검표/별표 쌍(`IC-003`), 주수술-주진단 매핑(`IC-005`), 입원 시 상태 '없음' 주진단 제외(`IC-006`), ICD-9-CM-3 형식(`IC-007`), 주진단 필수(`IC-009`), T80–T88 추가 코딩(`IC-011`), 제18장 증상·징후 안내(`IC-012`) 등을 포함합니다.
- **근거 계층별 심각도 상한**: `direct`는 `error`, `derived-from-principle`은 `warn`, `institutional-configuration`은 `info`로 상한을 두며 로드 시 인용 가드가 검증합니다.
- **매핑표 미하드코딩**: `IC-003`의 `pairs`와 `IC-005`의 `correspondence`는 기본 비어 있어 미설정 시 `skipped`에 명시적으로 기록됩니다.
- **읽기 전용 및 비판정 출력**: 원본 파일을 수정하지 않으며 코드 사전 조회나 DRG/청구 판정을 내리지 않습니다.

## 동작 방식

메모리에서 3계층 규칙 엔진(`IC-001`–`IC-012`)으로 구조와 형식을 대조해 `issues[]`와 `skipped[]`를 반환합니다.

![dsh-icd-rule-check 계층화 흐름도](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## 명령어, 도구 및 UI

- **도구**: `icd_rule_check`(`file` 절대 경로 또는 인라인 `material` JSON/YAML 지원; 상세 규칙은 [docs/configuration.md](docs/configuration.md) 참고).
- **UI**: 별도 클라이언트 slot이나 슬래시 명령 없이 DSH 기본 도구 카드로 결과를 표시합니다.

## 구성

플러그인 구성 키는 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`이며, 규칙 수준에서 `IC-003` `pairs`, `IC-005` `correspondence`, `IC-004`/`IC-010` 토글을 설정할 수 있습니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## 보안 경계, 권한 및 알려진 제한사항

- **권한**: 순수 로컬 읽기 전용 ESM 플러그인(`network: false`, `writes: []`)으로 환자 코딩 데이터가 외부로 전송되지 않습니다.
- **코드 목록 조회 및 복합 코딩 미수행**: 형식과 기록 내부 관계만 검사하며 특정 판본 목록 존재 여부나 DRG/DIP 분류를 대신 결정하지 않습니다.
- **`dsh-medrec-qc`와의 분업**: 본 플러그인은 ICD 형식·쌍 검사에 집중하며, 의무기록 표지 전반의 논리 점검은 `dsh-medrec-qc`와 함께 사용하세요.

## 호환성

- **호스트 및 런타임**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`.
- **변경 이력**: [CHANGELOG.md](CHANGELOG.md) 참고.

## 확장 및 고급 사용법

- **병원별 대조표 적용**: `rules/icd-rule-check.yaml`을 복사해 `IC-003` `pairs`와 `IC-005` `correspondence`를 채우고 `rulesFile`로 불러오세요.
- **선택 규칙 토글**: 필요에 따라 `IC-004`(`flagAsteriskUse`) 또는 `IC-010`(`requireNames`)를 활성화하세요.

## FAQ

**`†`나 `*`(예: `A18.1†`)가 붙은 코드가 `IC-001` 형식 오류로 잡히나요?**
아니요. `IC-001`은 정규식 검사 전에 `†`와 `*`를 제거하고 본체 형식만 검사합니다.

**`IC-003`과 `IC-005`에서 오류가 없으면 모두 일치한다는 뜻인가요?**
아닙니다. `pairs`와 `correspondence`가 기본 비어 있어 미설정 시 `skipped`에 기록됩니다. 병원 대조표를 채워야 비교가 실행됩니다.

**환자 코딩 기록이 업로드되거나 수정되나요?**
아니요. 완전 오프라인 읽기 전용으로 로컬 메모리에서만 실행됩니다.

## 생태계 및 상호운용성

PerryLink의 DeepSeek Harness 플러그인 제품군에 속하며 `dsh-medrec-qc`, `dsh-nurse-record-check`와 함께 의료 문서 품질 관리에 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run build
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
