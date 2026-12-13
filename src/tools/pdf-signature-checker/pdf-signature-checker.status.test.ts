import { describe, expect, it } from 'vitest';
import { getSignatureProblems } from './pdf-signature-checker.status';

describe('getSignatureProblems', () => {
  it('reports nothing for a signature that verified', () => {
    expect(getSignatureProblems({ verified: true, integrity: true, authenticity: true, expired: false })).toEqual([]);
  });

  it('lists every failed check, most serious first', () => {
    expect(getSignatureProblems({ verified: false, integrity: false, authenticity: false, expired: true })).toEqual(['integrity', 'authenticity', 'expired']);
  });

  it('still flags a signature that did not verify for another reason', () => {
    expect(getSignatureProblems({ verified: false, integrity: true, authenticity: true, expired: false })).toEqual(['unverified']);
  });
});
