export function byOrder({ order }: { order: 'asc' | 'desc' | null | undefined }) {
  return (a: string, b: string) => {
    return order === 'asc' ? a.localeCompare(b) : b.localeCompare(a);
  };
}

export function groupBy<T>(items: readonly T[], getKey: (item: T) => string): Record<string, T[]> {
  // Collected in a Map so keys such as 'constructor' can't hit Object.prototype.
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = getKey(item);
    const group = groups.get(key);
    if (group) {
      group.push(item);
    }
    else {
      groups.set(key, [item]);
    }
  }
  return Object.fromEntries(groups);
}
