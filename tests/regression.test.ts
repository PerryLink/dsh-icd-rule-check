import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'
import type { Ruleset } from '../src/shared/rules.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'icd-rule-check.yaml')

async function loadPack(): Promise<Ruleset> {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: { disabledRules?: string[]; onlyRules?: string[] } = {}) {
  return {
    plugin: 'dsh-icd-rule-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: overrides.disabledRules ?? [],
    onlyRules: overrides.onlyRules ?? [],
  }
}

async function run(material: unknown, overrides: Parameters<typeof runOptions>[0] = {}) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), await loadPack(), runOptions(overrides))
}

describe('regression: procedure locator and rule selection', () => {
  it('labels procedure findings with the procedure column', async () => {
    const material = {
      principalDiagnosis: { code: 'E11.900', name: '2型糖尿病' },
      principalProcedure: { code: 'BAD' },
    }
    const report = await run(material, { onlyRules: ['IC-007'] })
    const issues = report.issues.filter((issue) => issue.ruleId === 'IC-007')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.locator.column).toBe('主要手术')
  })

  it('does not execute a disabled rule', async () => {
    const material = { principalDiagnosis: { code: 'BAD' } }
    const report = await run(material, { disabledRules: ['IC-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'IC-001')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'IC-001')).toBe(true)
  })

  it('runs only the selected rule', async () => {
    const material = { principalDiagnosis: { code: 'BAD' } }
    const report = await run(material, { onlyRules: ['IC-001'] })
    expect(report.issues.every((issue) => issue.ruleId === 'IC-001')).toBe(true)
  })
})
