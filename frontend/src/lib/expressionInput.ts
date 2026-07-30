export function appendExpression(current: string, chunk: string): string {
  return current + chunk;
}

export function backspaceExpression(current: string): string {
  if (current.length === 0) {
    return current;
  }
  return current.slice(0, -1);
}

export function clearExpression(): string {
  return "";
}
