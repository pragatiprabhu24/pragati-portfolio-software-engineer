export function addTag(existing: string[], rawInput: string): string[] {
  const trimmed = rawInput.trim();
  if (!trimmed) return existing;
  if (existing.includes(trimmed)) return existing;
  return [...existing, trimmed];
}

export function removeTag(existing: string[], tagToRemove: string): string[] {
  return existing.filter((tag) => tag !== tagToRemove);
}
