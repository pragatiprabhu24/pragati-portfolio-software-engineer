// Drizzle only applies a column `.default(...)` on INSERT, never on UPDATE.
// Every PUT handler that patches a row needs to stamp `updatedAt` itself —
// this helper keeps that one line from being duplicated (and forgotten) in
// every route file.
export function withUpdatedAt<T extends Record<string, unknown>>(body: T): T & { updatedAt: string } {
  return { ...body, updatedAt: new Date().toISOString() };
}
