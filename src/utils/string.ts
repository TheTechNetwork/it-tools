// First character upper-cased, the rest lower-cased ('fOO bar' -> 'Foo bar').
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}
