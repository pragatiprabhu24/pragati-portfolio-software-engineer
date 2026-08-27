// Guards list-returning API responses against a malformed-but-HTTP-200 payload
// (e.g. `{}` instead of `[]`) so a bad response can't crash rendering downstream.
export function asArray<T>(data: unknown): T[] {
  return Array.isArray(data) ? (data as T[]) : [];
}
