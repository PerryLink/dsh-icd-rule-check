# dsh-icd-rule-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन रीड-ओनली लोकल प्लगइन

## परिचय

`dsh-icd-rule-check` मेडिकल कोडर्स और अस्पताल गुणवत्ता-नियंत्रण टीमों के लिए एक ऑफ़लाइन रीड-ओनली DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML इनपेशेंट मेडिकल-रिकॉर्ड कोडिंग शीट पढ़ता है और `rules/icd-rule-check.yaml` (`IC-001`–`IC-012`) के आधार पर ICD-10 व ICD-9-CM-3 सिंटैक्स, डुप्लिकेट, डैगर/एस्टरिस्क पेयरिंग, आवश्यक मुख्य निदान और T80–T88 जटिलता संकेतों की जाँच करता है।

![dsh-icd-rule-check टूल कार्ड](docs/assets/dsh-icd-rule-check-tool-card-2026-12-14.png)

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-icd-rule-check
```

2. प्रोफ़ाइल पैच में सक्षम करें (डिफ़ॉल्ट `rules/icd-rule-check.yaml`):

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
```

3. पंजीकरण सत्यापित करें और बंडल किया गया नमूना चलाएँ (पहले `pnpm run build` चलाएँ):

```sh
dsh --profile <name> --dump-config | grep 'dsh-icd-rule-check'
node samples/quickstart/run.mjs --check
```

नमूना इनपुट `samples/quickstart/input/` (`IC-001-unsafe.json`) और अपेक्षित आउटपुट `samples/quickstart/expected/result.json` में हैं। अनइंस्टॉल: `dsh plugin --profile <name> remove dsh-icd-rule-check`।

## मुख्य क्षमताएँ

- **12 स्तरीकृत कोडिंग नियम**: ICD-10 रूप (`IC-001`, जाँच से पहले `†`/`*` हटाता है), डुप्लिकेट निदान (`IC-002`), डैगर/एस्टरिस्क जोड़ी (`IC-003`), निदान-प्रक्रिया मानचित्रण (`IC-005`), प्रवेश स्थिति बहिष्करण (`IC-006`), ICD-9-CM-3 रूप (`IC-007`), मुख्य निदान आवश्यक (`IC-009`), T80–T88 अतिरिक्त कोड (`IC-011`) और अध्याय XVIII लक्षण नियम (`IC-012`)।
- **साक्ष्य-स्तरीय गंभीरता सीमा**: `direct` की सीमा `error`, `derived-from-principle` की `warn`, और `institutional-configuration` की `info` है।
- **कोई हार्डकोडेड कैटलॉग तालिका नहीं**: `IC-003` `pairs` और `IC-005` `correspondence` डिफ़ॉल्ट रूप से खाली हैं और कॉन्फ़िगर होने तक `skipped` में रिपोर्ट होते हैं।
- **रीड-ओनली और गैर-निर्णयात्मक आउटपुट**: स्रोत फ़ाइलें कभी संशोधित नहीं होतीं और कोई DRG या बिलिंग निर्णय नहीं दिया जाता।

## कार्यप्रणाली

प्लगइन मेमोरी में 3-स्तरीय नियम इंजन (`IC-001`–`IC-012`) से संरचना व सिंटैक्स जाँच कर `issues[]` और `skipped[]` लौटाता है।

![dsh-icd-rule-check स्तरीकृत फ़्लो](docs/assets/dsh-icd-rule-check-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `icd_rule_check` (`file` या इनलाइन `material` JSON/YAML; पूर्ण 12-नियम तालिका [docs/configuration.md](docs/configuration.md) में)।
- **UI**: मानक DSH टूल कार्ड के माध्यम से प्रदर्शित होता है (कोई अतिरिक्त क्लाइंट स्लॉट या स्लैश कमांड नहीं)।

## कॉन्फ़िगरेशन

प्लगइन-स्तरीय कुंजियाँ `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` और `timeoutMs` हैं; नियम-स्तरीय विकल्प `IC-003` `pairs`, `IC-005` `correspondence` व `IC-004`/`IC-010` टॉगल कॉन्फ़िगर करते हैं। विवरण [docs/configuration.md](docs/configuration.md) में देखें।

```yaml
- insert:
    - id: dsh-icd-rule-check
      name: dsh-icd-rule-check
      config:
        disabledRules: [IC-008]
        timeoutMs: 120000
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: पूर्णतः स्थानीय रीड-ओनली ESM प्लगइन (`network: false`, `writes: []`); रोगी कोडिंग डेटा कभी उपकरण से बाहर नहीं जाता।
- **कोई कोड-कैटलॉग लुकअप या कॉम्बिनेशन कोडिंग नहीं**: केवल सिंटैक्स और आंतरिक संबंध जाँचता है, न कि बिलिंग/DRG निर्धारण।
- **`dsh-medrec-qc` से कार्य विभाजन**: यह ICD कोडिंग सिंटैक्स और पेयरिंग पर केंद्रित है; संपूर्ण फ़्रंट-पेज लॉजिक QC हेतु `dsh-medrec-qc` का उपयोग करें।

## संगतता

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`, और `pnpm@11.28.5`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## विस्तार और उन्नत उपयोग

- **अस्पताल कैटलॉग तालिकाएँ**: `rules/icd-rule-check.yaml` कॉपी करें, `IC-003` `pairs` व `IC-005` `correspondence` भरें और `rulesFile` से लोड करें।
- **वैकल्पिक नियम टॉगल**: स्थानीय नीति के अनुसार `IC-004` (`flagAsteriskUse`) या `IC-010` (`requireNames`) सक्षम करें।

## FAQ

**क्या `†` या `*` चिह्न (जैसे `A18.1†`) से `IC-001` प्रारूप त्रुटि आती है?**
नहीं। `IC-001` पैटर्न जाँचने से पहले `†` और `*` हटा देता है।

**`IC-003` और `IC-005` डिफ़ॉल्ट रूप से कुछ क्यों नहीं चिह्नित करते?**
उनकी `pairs` और `correspondence` तालिकाएँ खाली होती हैं और कॉन्फ़िगर होने तक स्पष्ट रूप से `skipped` में रिपोर्ट होती हैं।

**क्या रोगी कोडिंग रिकॉर्ड अपलोड या संशोधित किए जाते हैं?**
नहीं। सभी जाँचें शून्य नेटवर्क और शून्य लेखन के साथ मेमोरी में स्थानीय रूप से चलती हैं।

## इकोसिस्टम और अंतर-संचालन

यह PerryLink के DeepSeek Harness प्लगइन परिवार का हिस्सा है और `dsh-medrec-qc` व `dsh-nurse-record-check` के साथ काम करता है। पूर्ण सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के अंतर्गत।
