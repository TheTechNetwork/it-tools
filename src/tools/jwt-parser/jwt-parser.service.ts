import { decodeJwt as decodeJwtPayload, decodeProtectedHeader } from 'jose';
import { ALGORITHM_DESCRIPTIONS, CLAIM_DESCRIPTIONS } from './jwt-parser.constants';

export function decodeJwt({ jwt }: { jwt: string }) {
  const rawHeader = decodeProtectedHeader(jwt);
  const rawPayload = decodeJwtPayload(jwt);

  const header = Object.entries(rawHeader).map(([claim, value]) => parseClaims({ claim, value }));
  const payload = Object.entries(rawPayload).map(([claim, value]) => parseClaims({ claim, value }));

  return {
    header,
    payload,
  };
}

function parseClaims({ claim, value }: { claim: string; value: unknown }) {
  const claimDescription = CLAIM_DESCRIPTIONS[claim];
  const formattedValue = typeof value === 'object' && value !== null ? JSON.stringify(value, null, 3) : String(value ?? '');
  const friendlyValue = getFriendlyValue({ claim, value });

  return {
    value: formattedValue,
    friendlyValue,
    claim,
    claimDescription,
  };
}

function getFriendlyValue({ claim, value }: { claim: string; value: unknown }) {
  if (['exp', 'nbf', 'iat'].includes(claim)) {
    return dateFormatter(value);
  }

  if (claim === 'alg' && typeof value === 'string') {
    return ALGORITHM_DESCRIPTIONS[value];
  }

  return undefined;
}

function dateFormatter(value: unknown) {
  if (value == null) {
    return undefined;
  }

  const date = new Date(Number(value) * 1000);
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
}
