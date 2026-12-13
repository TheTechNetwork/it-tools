import RandExp from '@unabandoned/randexp';

interface RegExpGroupIndices {
  [name: string]: [number, number];
}
interface RegExpIndices extends Array<[number, number]> {
  groups: RegExpGroupIndices;
}
interface RegExpExecArrayWithIndices extends RegExpExecArray {
  indices: RegExpIndices;
}
interface GroupCapture {
  name: string;
  value: string;
  start: number;
  end: number;
};

export function matchRegex(regex: string, text: string, flags: string) {
  // if (regex === '' || text === '') {
  //   return [];
  // }

  let lastIndex = -1;
  const re = new RegExp(regex, flags);
  const results = [];
  let match = re.exec(text) as RegExpExecArrayWithIndices;
  while (match !== null) {
    if (re.lastIndex === lastIndex || match[0] === '') {
      break;
    }
    const indices = match.indices;
    const captures: Array<GroupCapture> = [];
    Object.entries(match).forEach(([captureName, captureValue]) => {
      if (captureName !== '0' && captureName.match(/\d+/)) {
        const captureIndices = indices?.[Number(captureName)];
        if (captureIndices) {
          captures.push({
            name: captureName,
            value: captureValue,
            start: captureIndices[0] ?? 0,
            end: captureIndices[1] ?? 0,
          });
        }
      }
    });
    const groups: Array<GroupCapture> = [];
    Object.entries(match.groups || {}).forEach(([groupName, groupValue]) => {
      const groupIndices = indices?.groups?.[groupName];
      if (groupIndices) {
        groups.push({
          name: groupName,
          value: groupValue,
          start: groupIndices[0] ?? 0,
          end: groupIndices[1] ?? 0,
        });
      }
    });
    results.push({
      index: match.index,
      value: match[0],
      captures,
      groups,
    });
    lastIndex = re.lastIndex;
    match = re.exec(text) as RegExpExecArrayWithIndices;
  }
  return results;
}

// Token types of the `ret` parser that RandExp uses.
const RET_TYPES = { ROOT: 0, GROUP: 1, POSITION: 2, SET: 3, REPETITION: 5, REFERENCE: 6, CHAR: 7 } as const;

interface RetToken {
  type: number;
  options?: RetToken[][];
  stack?: RetToken[];
  value?: RetToken | number;
  min?: number;
  max?: number;
  followedBy?: boolean;
  notFollowedBy?: boolean;
  remember?: boolean;
}

// Longest sample a pattern can produce, without producing it. A pattern such
// as `(a{1000}){1000}` would otherwise make the sample loop a million times,
// and the pattern can come from a shared link.
export function estimateSampleLength(token: RetToken, unboundedMax: number, referenceLength = 0): number {
  switch (token.type) {
    case RET_TYPES.ROOT:
    case RET_TYPES.GROUP: {
      if (token.followedBy || token.notFollowedBy) {
        return 0;
      }
      const branches = token.options ?? [token.stack ?? []];
      return Math.max(0, ...branches.map(stack => stack.reduce((sum, child) => sum + estimateSampleLength(child, unboundedMax, referenceLength), 0)));
    }
    case RET_TYPES.REPETITION: {
      const times = token.max === Infinity ? (token.min ?? 0) + unboundedMax : (token.max ?? 0);
      return times * estimateSampleLength(token.value as RetToken, unboundedMax, referenceLength);
    }
    case RET_TYPES.REFERENCE:
      return referenceLength;
    case RET_TYPES.SET:
    case RET_TYPES.CHAR:
      return 2;
    default:
      return 0;
  }
}

export const MAX_SAMPLE_LENGTH = 10_000;
// How many times an open-ended quantifier (*, +, {n,}) repeats at most.
const UNBOUNDED_REPEAT = 10;

// A random string matching the pattern, or '' when the pattern is invalid or
// its samples could be longer than MAX_SAMPLE_LENGTH.
export function generateRegexSample(pattern: string): string {
  try {
    const randexp = new RandExp(new RegExp(pattern.replace(/\(\?<[^>]*>/g, '(?:')));
    randexp.max = UNBOUNDED_REPEAT;
    const tokens = (randexp as unknown as { tokens: RetToken }).tokens;
    // A back-reference repeats a group: count it as the longest group could be.
    const longestGroup = estimateSampleLength(tokens, UNBOUNDED_REPEAT);
    if (estimateSampleLength(tokens, UNBOUNDED_REPEAT, longestGroup) > MAX_SAMPLE_LENGTH) {
      return '';
    }
    return randexp.gen();
  }
  catch {
    return '';
  }
}
