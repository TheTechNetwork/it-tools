import type { SignatureInfo } from './pdf-signature-checker.types';

export type SignatureProblem = 'integrity' | 'authenticity' | 'expired' | 'unverified';

// Why a signature cannot be trusted, most serious first. Empty when it verified.
export function getSignatureProblems(signature: Pick<SignatureInfo, 'verified' | 'integrity' | 'authenticity' | 'expired'>): SignatureProblem[] {
  const problems: SignatureProblem[] = [];
  if (!signature.integrity) {
    problems.push('integrity');
  }
  if (!signature.authenticity) {
    problems.push('authenticity');
  }
  if (signature.expired) {
    problems.push('expired');
  }
  if (!signature.verified && problems.length === 0) {
    problems.push('unverified');
  }
  return problems;
}
