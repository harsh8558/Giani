import type { Login } from '@gianis/validators/auth';
export type Account = {
  name: string;
  id: string;
  outletIds: string[];
} & (
  | { panel: 'admin'; email: string; roles: string[]; capabilities: string[] }
  | { panel: 'franchise' }
);
async function post(action: string, body?: Login) {
  return fetch('/api/auth/' + action, {
    method: 'POST',
    headers: { 'X-Gianis-Request': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });
}
export async function login(values: Login) {
  const response = await post('login', values);
  if (response.status === 401) return 'Check your email and password.';
  if (response.status === 400)
    return 'Enter a valid email address and password.';
  if (!response.ok) throw new Error('Login unavailable');
  return null;
}
export async function logout() {
  const response = await post('logout');
  if (!response.ok && response.status !== 401)
    throw new Error('Logout unavailable');
}
let renewing: Promise<Response> | undefined;
export async function currentAccount(): Promise<Account | null> {
  const read = () => fetch('/api/auth/me', { cache: 'no-store' });
  let response = await read();
  if (response.status === 401) {
    renewing ??= post('refresh').finally(() => {
      renewing = undefined;
    });
    const refresh = await renewing;
    if (!refresh.ok && refresh.status !== 401)
      throw new Error('Refresh unavailable');
    response = await read();
  }
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Session unavailable');
  return response.json();
}
