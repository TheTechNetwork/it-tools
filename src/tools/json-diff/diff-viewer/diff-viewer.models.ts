import type { VNodeChild } from 'vue';
import type { ArrayDifference, Difference, ObjectDifference } from '../json-diff.types';
import { h } from 'vue';
import { useCopy } from '@/composable/copy';

export function DiffRootViewer({ diff }: { diff: Difference }) {
  return h('div', { class: 'diffs-viewer' }, [
    h('ul', [DiffViewer({ diff, showKeys: false })]),
  ]);
}

function DiffViewer({ diff, showKeys = true }: { diff: Difference; showKeys?: boolean }): VNodeChild {
  const { type, status } = diff;

  if (status === 'updated') {
    return ComparisonViewer({ diff, showKeys });
  }

  if (type === 'array') {
    return ChildrenViewer({ diff, showKeys, showChildrenKeys: false, openTag: '[', closeTag: ']' });
  }

  if (type === 'object') {
    return ChildrenViewer({ diff, showKeys, openTag: '{', closeTag: '}' });
  }

  return LineDiffViewer({ diff, showKeys });
}

// `key: ` before a value, or nothing when keys are hidden.
function KeyLabel({ key, showKeys }: { key: unknown; showKeys?: boolean }): VNodeChild {
  return showKeys && [h('span', { class: 'key' }, String(key)), ': '];
}

function LineDiffViewer({ diff, showKeys }: { diff: Difference; showKeys?: boolean }) {
  const { value, key, status, oldValue } = diff;
  const valueToDisplay = status === 'removed' ? oldValue : value;

  return h('li', [
    h('span', { class: [status, 'result'] }, [
      KeyLabel({ key, showKeys }),
      Value({ value: valueToDisplay, status }),
    ]),
    ',',
  ]);
}

function ComparisonViewer({ diff, showKeys }: { diff: Difference; showKeys?: boolean }) {
  const { value, key, oldValue } = diff;

  return h('li', { class: 'updated-line' }, [
    KeyLabel({ key, showKeys }),
    Value({ value: oldValue, status: 'removed' }),
    Value({ value, status: 'added' }),
    ',',
  ]);
}

function ChildrenViewer({
  diff,
  openTag,
  closeTag,
  showKeys,
  showChildrenKeys = true,
}: {
  diff: ArrayDifference | ObjectDifference;
  showKeys: boolean;
  showChildrenKeys?: boolean;
  openTag: string;
  closeTag: string;
}) {
  const { children, key, status, type } = diff;

  return h('li', [
    h('div', { class: [type, status], style: { display: 'inline-block' } }, [
      KeyLabel({ key, showKeys }),
      openTag,
      children.length > 0 && h('ul', children.map(diff => DiffViewer({ diff, showKeys: showChildrenKeys }))),
      `${closeTag},`,
    ]),
  ]);
}

function formatValue(value: unknown) {
  if (value === null) {
    return 'null';
  }

  return JSON.stringify(value);
}

function Value({ value, status }: { value: unknown; status: string }) {
  const formatedValue = formatValue(value);

  const { copy } = useCopy({ source: formatedValue });

  return h('span', { class: ['value', status], onClick: () => copy() }, formatedValue);
}
