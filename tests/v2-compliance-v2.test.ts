import { describe, it, expect } from 'vitest';
import { runIcdRuleCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-icd-rule-check v2 compliance', () => {
  it('enforces medical offlineOnly guard and validates ICD format', () => {
    expect(() =>
      runIcdRuleCheckV2({ docId: 'MR-1', text: 'Chart', fields: { primaryIcdCode: 'J18.9' } }, undefined, {
        asOfDate: '2026-06-01',
        offlineOnly: true,
        remoteLlmAllowed: true,
      }),
    ).toThrow(/offlineOnly/);
    const res = runIcdRuleCheckV2(
      { docId: 'MR-2', text: 'Chart', fields: { primaryIcdCode: 'INVALID' } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
  });
});
