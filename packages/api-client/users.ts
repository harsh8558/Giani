import { currentAccount } from './auth';
import type {
  Query,
  RoleQuery,
  HistoryEvent,
  RoleDirectory,
  Role,
  RoleInput,
  UserInput,
  UserRow,
} from '@gianis/validators/users';

const messages: Record<string, string> = {
  DUPLICATE_USER: 'This email address is already in use.',
  DUPLICATE_ROLE: 'This role name is already in use.',
  ACCESS_DENIED: 'You cannot make this change with your permissions.',
  INVALID_ROLE: 'Check the role name and permissions.',
  INVALID_USER: 'Check the user details.',
  RETRY: 'Another change was saved. Reload and try again.',
};
async function request<T>(
  path: string,
  body?: UserInput | RoleInput,
): Promise<T> {
  const send = () =>
    fetch('/api/users' + path, {
      cache: 'no-store',
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'X-Gianis-Request': '1' },
      body: JSON.stringify(body),
    });
  let response = await send();
  if (response.status === 401 && (await currentAccount()))
    response = await send();
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      messages[error.code] ?? 'Request failed. Refresh the page and try again.',
    );
  }
  return response.json();
}
export type Directory = { users: UserRow[]; total: number; roles: Role[] };
export function listUsers(query: Query) {
  const params = new URLSearchParams({ ...query, page: String(query.page) });
  return request<Directory>('?' + params);
}
export const listRoles = () => request<Role[]>('/roles');
export const roleDirectory = (q: RoleQuery) =>
  request<RoleDirectory>(
    '/roles/list?' + new URLSearchParams({ ...q, page: String(q.page) }),
  );
export const userHistory = (id: string) =>
  request<HistoryEvent[]>('/history?id=' + encodeURIComponent(id));
export const roleHistory = (id: string) =>
  request<HistoryEvent[]>('/roles/history?id=' + encodeURIComponent(id));
export const saveUser = (data: UserInput) => request<{ id: string }>('', data);
export const saveRole = (data: RoleInput) =>
  request<{ id: string }>('/roles', data);
