# dsh-icd-rule-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन रीड-ओनली स्थानीय प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,380** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-icd-rule-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-icd-rule-check` मेडिकल कोडर्स और अस्पताल QA टीमों के लिए एक ऑफ़लाइन, रीड-ओनली DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML इनपेशेंट मेडिकल-रिकॉर्ड फ्रंट-पेज कोडिंग शीट (मुख्य/अन्य निदान, मुख्य/अन्य प्रक्रियाएं और भर्ती स्थिति) पढ़ता है और ICD-10 व ICD-9-CM-3 प्रारूप, डुप्लिकेट, डैगर/एस्टरिस्क जोड़ी, अनिवार्य मुख्य निदान और T80–T88 जटिलता द्वितीयक-कोडिंग संकेतों के लिए `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) का मूल्यांकन करता है।

![dsh-icd-rule-check टूल कार्ड स्क्रीनशॉट](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
# या GitHub से इंस्टॉल करें:
dsh plugin --profile <name> add github:PerryLink/dsh-icd-rule-check
```

2. अपने प्रोफ़ाइल पैच में इसे सक्षम करें (`rules/icd-rule-check.yaml` के साथ तुरंत काम करता है):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. पंजीकरण सत्यापित करें और बंडल किया गया उदाहरण चलाएं (`lib/` बनाने के लिए पहले `pnpm run build` चलाएं):

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

उदाहरण इनपुट `samples/quickstart/input/` में और अपेक्षित आउटपुट `samples/quickstart/expected/result.json` में हैं। अनइंस्टॉल करने के लिए `dsh plugin --profile <name> remove dsh-icd-rule-check` चलाएं।

## मुख्य क्षमताएं

- **बारह स्तरीय कोडिंग नियम**: ICD-10 सिंटैक्स (`IC-001`, पहले `†`/`*` हटाकर), डुप्लिकेट निदान (`IC-002`), डैगर/एस्टरिस्क जोड़ी (`IC-003`), निदान-से-प्रक्रिया मैपिंग (`IC-005`), भर्ती-स्थिति अपवर्जन (`IC-006`), ICD-9-CM-3 सिंटैक्स (`IC-007`), अनिवार्य मुख्य निदान (`IC-009`), T80–T88 द्वितीयक कोड संकेत (`IC-011`), और अध्याय XVIII लक्षण नियम (`IC-012`) को कवर करता है।
- **साक्ष्य-स्तरीय गंभीरता सीमा**: `direct` नियम अधिकतम `error`, `derived-from-principle` अधिकतम `warn`, और `institutional-configuration` अधिकतम `info` पर सीमित हैं, जो लोड समय पर सत्यापित होते हैं।
- **कोई हार्डकोड कैटलॉग तालिका नहीं**: `IC-003` के `pairs` और `IC-005` के `correspondence` खाली आते हैं और आपके अस्पताल के लाइसेंस प्राप्त कैटलॉग संस्करण से भरे जाने तक `skipped` में रिपोर्ट होते हैं।
- **रीड-ओनली, गैर-निर्णायक आउटपुट**: कभी स्रोत रिकॉर्ड नहीं बदलता, कैटलॉग लुकअप या अनुपालन निर्णय नहीं करता, और गैर-घातक पार्स `warnings` शामिल करता है।

## कार्यप्रणाली

प्लगइन शुद्ध मेमोरी में त्रि-स्तरीय नियम सेट (`IC-001`–`IC-012`) के माध्यम से कोडिंग रिकॉर्ड फ़ील्ड की जांच करता है और कोडर समीक्षा के लिए संरचित `issues[]` व `skipped[]` सूचियां उत्पन्न करता है।

![dsh-icd-rule-check स्तरीय प्रवाह](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `icd_rule_check` (`file` पूर्ण पथ या इनलाइन `material` JSON/YAML स्वीकार करता है; सभी 12 नियमों की तालिका व पैरामीटर [docs/configuration.md](docs/configuration.md) में देखें)।
- **UI**: बिना अतिरिक्त क्लाइंट स्लॉट या स्लैश कमांड के सीधे DSH होस्ट टूल कार्ड के माध्यम से प्रदर्शित होता है।

## कॉन्फ़िगरेशन

प्लगइन-स्तरीय कुंजियों में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, और `timeoutMs` शामिल हैं; नियम-स्तरीय विकल्प `IC-003` के `pairs`, `IC-005` के `correspondence`, `IC-004`/`IC-010` टॉगल और `IC-006` के `flagCode` को कॉन्फ़िगर करते हैं। देखें [docs/configuration.md](docs/configuration.md)।

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **अनुमतियां**: शुद्ध स्थानीय, रीड-ओनली ESM प्लगइन (`network: false`, `writes: []`); मेडिकल रिकॉर्ड कभी आपकी मशीन से बाहर नहीं जाते और स्रोत फ़ाइलें कभी नहीं बदलतीं।
- **कोई कोड-कैटलॉग लुकअप या संयोजन कोडिंग नहीं**: केवल सिंटैक्स और आंतरिक रिकॉर्ड संबंध सत्यापित करता है—लाइसेंस प्राप्त कैटलॉग में कोड के अस्तित्व या बिलिंग/DRG निर्णय की पुष्टि नहीं करता।
- **`dsh-medrec-qc` बनाम दायरा**: ICD कोडिंग सिंटैक्स और जोड़ी पर केंद्रित है; व्यापक इनपेशेंट फ्रंट-पेज लॉजिक जांच के लिए `dsh-medrec-qc` के साथ उपयोग करें।

## संगतता

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25`, और `pnpm@11.7.0`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## एक्सटेंशन और उन्नत उपयोग

- **अस्पताल कैटलॉग तालिकाएं**: `rules/icd-rule-check.yaml` की प्रतिलिपि बनाएं, अपने अस्पताल के क्लिनिकल संस्करण के अनुसार `IC-003` के `pairs` व `IC-005` के `correspondence` भरें, या `IC-001` रेगेक्स अनुकूलित करें, फिर `rulesFile` से लोड करें।
- **वैकल्पिक नियम टॉगल**: स्थानीय रिपोर्टिंग नीति के अनुसार `IC-004` (`flagAsteriskUse`) या `IC-010` (`requireNames`) सक्षम करें।

## सामान्य प्रश्न (FAQ)

**क्या `†` या `*` चिह्न (जैसे `A18.1†`) `IC-001` प्रारूप त्रुटियां पैदा करेंगे?**
नहीं। `IC-001` ICD-10 सिंटैक्स पैटर्न सत्यापित करने से पहले डैगर/एस्टरिस्क चिह्न हटा देता है।

**`IC-003` और `IC-005` डिफ़ॉल्ट रूप से कुछ क्यों नहीं चिह्नित करते?**
उनकी `pairs` और `correspondence` तालिकाएं खाली आती हैं और `skipped` के अंतर्गत रिपोर्ट होती हैं ताकि अनकॉन्फ़िगर जांच पास न लगें। तुलना सक्रिय करने के लिए उन्हें अपने स्थानीय कैटलॉग से भरें।

**क्या रोगी कोडिंग रिकॉर्ड अपलोड या संशोधित किए जाते हैं?**
नहीं। सभी जांचें बिना नेटवर्क और बिना लेखन के स्थानीय मेमोरी में चलती हैं।

## इकोसिस्टम और अंतरसंचालनीयता

[PerryLink](https://github.com/PerryLink) DeepSeek Harness प्लगइन परिवार का हिस्सा, जो `dsh-medrec-qc` और `dsh-nurse-record-check` के साथ काम करता है। सभी 99 प्लगइन [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` टाइप-चेकिंग, Vitest परीक्षण, उद्धरण गार्ड (`check:citations`), README सिंक जांच, स्व-निहित सत्यापन और लॉकफ़ाइल जांच चलाता है। [Apache-2.0](LICENSE) के अंतर्गत लाइसेंस प्राप्त।

<!-- automd:footer -->
