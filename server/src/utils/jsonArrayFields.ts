// Shared helpers for the small set of columns that store a JSON-encoded
// array of strings as TEXT (e.g. `technologies`, `highlights`, `images`).
// The API's contract for these fields is "array of strings" on both the way
// in and the way out — these helpers convert at the DB boundary so route
// handlers can work with real arrays.

export function serializeJsonArrayFields<T extends Record<string, unknown>>(
  body: T,
  fields: readonly string[],
): T {
  const result: Record<string, unknown> = { ...body };
  for (const field of fields) {
    if (Array.isArray(result[field])) {
      result[field] = JSON.stringify(result[field]);
    }
  }
  return result as T;
}

export function deserializeJsonArrayFields<T extends Record<string, unknown>>(
  row: T,
  fields: readonly string[],
): T {
  const result: Record<string, unknown> = { ...row };
  for (const field of fields) {
    const value = result[field];
    if (typeof value === 'string') {
      try {
        result[field] = JSON.parse(value);
      } catch {
        result[field] = [];
      }
    }
  }
  return result as T;
}
