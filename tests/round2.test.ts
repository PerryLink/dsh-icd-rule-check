import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'
import { buildView } from '../src/view.ts'
import type { Ruleset } from '../src/shared/rules.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'icd-rule-check.yaml')

function options(onlyRules: string[] = []) {
  return {
    plugin: 'dsh-icd-rule-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules,
  }
}

async function loadPack(): Promise<Ruleset> {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

async function run(material: unknown, onlyRules: string[] = []) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), await loadPack(), options(onlyRules))
}

async function runWithRuleset(material: unknown, ruleset: Ruleset, onlyRules: string[] = []) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options(onlyRules))
}

describe('round 2: generated-wording guard', () => {
  it('guards generated labels but not material text', async () => {
    const report = await run({ principalDiagnosis: { code: 'E11.900', name: '2型糖尿病' } })
    const view = buildView({ ...report, target: '不合规材料', warnings: ['材料含违规字样'] })
    expect(view.markdown).toContain('不合规材料')
    expect(view.markdown).toContain('材料解析提示')
    expect(view.warnings).toEqual(['材料含违规字样'])
    const materialProbe = {
      id: 'material-probe',
      ruleId: 'PROBE-002',
      severity: 'warn' as const,
      locator: {},
      found: '材料原文含违规字样',
      expected: '字段应填写',
      basis: '依据说明',
    }
    const materialView = buildView({ ...report, issues: [...report.issues, materialProbe] })
    expect(materialView.markdown).toContain('材料原文含违规字样')
    const authorProbe = {
      id: 'author-probe',
      ruleId: 'PROBE-001',
      severity: 'warn' as const,
      locator: {},
      found: '材料原文',
      expected: '该材料构成违规',
      basis: '探针',
    }
    expect(() => buildView({ ...report, issues: [...report.issues, authorProbe] })).toThrow(/forbidden/)
    expect(() => buildView({ ...report, plugin: '违规插件' })).toThrow(/forbidden/)
  })
})

describe('round 2: IC-005 overlapping groups and IC-008 minOverlap', () => {
  it('accepts a procedure allowed by any overlapping correspondence group', async () => {
    const pack = await loadPack()
    const ruleset: Ruleset = {
      ...pack,
      rules: pack.rules.map((rule) =>
        rule.id === 'IC-005'
          ? {
              ...rule,
              params: {
                ...rule.params,
                correspondence: [
                  { diagnosis: ['E11'], procedures: ['31.1'] },
                  { diagnosis: ['E11.9'], procedures: ['31.2'] },
                ],
              },
            }
          : rule,
      ),
    }
    const material = {
      principalDiagnosis: { code: 'E11.900', name: '2型糖尿病' },
      principalProcedure: { code: '31.2' },
    }
    const report = await runWithRuleset(material, ruleset, ['IC-005'])
    expect(report.issues.filter((issue) => issue.ruleId === 'IC-005')).toHaveLength(0)
  })

  it('reads minOverlap from the rule pack', async () => {
    const pack = await loadPack()
    const ruleset: Ruleset = {
      ...pack,
      rules: pack.rules.map((rule) =>
        rule.id === 'IC-008' ? { ...rule, params: { ...rule.params, minOverlap: 3 } } : rule,
      ),
    }
    const material = {
      chiefComplaint: '腹痛',
      principalDiagnosis: { code: 'R10.4', name: '腹痛' },
    }
    const report = await runWithRuleset(material, ruleset, ['IC-008'])
    expect(report.issues.filter((issue) => issue.ruleId === 'IC-008')).toHaveLength(1)
  })
})
