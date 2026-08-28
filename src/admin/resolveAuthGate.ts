export type AuthGateResult = 'loading' | 'redirect' | 'allow';

export function resolveAuthGate(isLoading: boolean, isAuthenticated: boolean): AuthGateResult {
  if (isLoading) return 'loading';
  return isAuthenticated ? 'allow' : 'redirect';
}
