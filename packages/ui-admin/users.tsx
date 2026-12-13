'use client';
import { HistoryDrawer } from './history';
import { Filters, Pagination } from './directory-tools';
import { SkeletonRows } from './skeleton';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import {
  CheckCircle2,
  Ban,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Columns3,
  Download,
  Clock3,
  Plus,
  Search,
  Settings,
  SquarePen,
  X,
  EllipsisVertical,
} from 'lucide-react';
import {
  userHistory,
  listUsers,
  saveUser,
  type Directory,
} from '@gianis/api-client/users';
import {
  userSchema,
  type UserInput,
  type Role,
  type UserRow,
  type Query,
} from '@gianis/validators/users';

export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="team-modal"
      aria-label={title}
      onCancel={close}
    >
      <section>
        <div className="team-bar">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
export function message(error: unknown) {
  return error instanceof Error ? error.message : 'Please try again.';
}
type EditorProps = { close: () => void; saved: () => void; grants: string[] };
function UserEditor({
  user,
  roles,
  close,
  saved,
  grants,
}: EditorProps & { user?: UserRow; roles: Role[] }) {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<UserInput>({
    defaultValues: {
      name: user?.name,
      email: user?.email,
      phone: user?.phone ?? '',
      enabled: user?.enabled ?? true,
      roleIds: user?.roleIds ?? [],
    },
  });
  const [error, setError] = useState('');
  const submit = handleSubmit(async (values) => {
    const result = userSchema.safeParse({ ...values, id: user?.id });
    if (!result.success) {
      setError(
        result.error.issues[0].path[0] === 'roleIds'
          ? 'Choose at least one role.'
          : result.error.issues[0].message,
      );
      return;
    }
    try {
      await saveUser(result.data);
      saved();
    } catch (e) {
      setError(message(e));
    }
  });
  return (
    <Modal title={user ? 'Edit User' : 'New User'} close={close}>
      <form method="post" onSubmit={submit}>
        <label>
          Name
          <input required {...register('name')} />
        </label>
        <label>
          Email
          <input required type="email" {...register('email')} />
        </label>
        <label>
          Phone
          <input type="tel" {...register('phone')} />
        </label>
        <label>
          {user ? 'New password (optional)' : 'Password'}
          <input
            required={!user}
            autoComplete="new-password"
            type="password"
            {...register('password')}
          />
        </label>
        <fieldset>
          <legend>Roles</legend>
          {roles
            .filter(
              (r) =>
                grants.includes('*') ||
                r.codes.every((code) => grants.includes(code)),
            )
            .map((r) => (
              <label key={r.id}>
                <input type="checkbox" value={r.id} {...register('roleIds')} />
                {r.name}
              </label>
            ))}
        </fieldset>
        <label>
          <input type="checkbox" {...register('enabled')} />
          Active
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="team-primary" disabled={isSubmitting}>
          {user ? 'Save changes' : 'Create user'}
        </button>
      </form>
    </Modal>
  );
}

const columns = [
  'Photo',
  'Name',
  'Email',
  'Roles',
  'Phone',
  'Last Login',
] as const;
function names(row: UserRow, roles: Role[]) {
  return roles.filter((r) => row.roleIds.includes(r.id)).map((r) => r.name);
}
function exportCsv({ users, roles }: Directory) {
  const rows = [
    ['Name', 'Email', 'Roles', 'Phone', 'Last Login', 'Status'],
    ...users.map((u) => [
      u.name,
      u.email,
      names(u, roles).join(', '),
      u.phone ?? '',
      u.lastLogin ?? '',
      u.enabled ? 'Active' : 'Inactive',
    ]),
  ];
  downloadCsv(rows, 'hq-users.csv');
}
export function downloadCsv(rows: string[][], filename: string) {
  const csv = rows
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            value.replace(/^\s*[=+@-]/, "'$&").replaceAll('"', '""') +
            '"',
        )
        .join(','),
    )
    .join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }),
  );
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
const initial: Query = {
  search: '',
  status: 'active',
  role: '',
  phone: 'all',
  perPage: '10',
  direction: 'asc',
  sort: 'name',
  page: 1,
};
const widths = {
  Photo: 65,
  Name: 155,
  Email: 195,
  Roles: 145,
  Phone: 133,
  'Last Login': 165,
};
type Props = {
  pending?: boolean;
  account: { id: string; capabilities: string[] };
  canUsers: boolean;
  canRoles: boolean;
  navigate: (path: string) => void;
};
export function Users({
  account,
  canUsers,
  canRoles,
  navigate,
  pending = false,
}: Props) {
  const [resultData, setData] = useState<Directory>();
  const data: Directory = resultData ?? {
    users: [],
    roles: [],
    total: 0,
  };
  const [query, setQuery] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, reload] = useState(0);
  const [modal, setModal] = useState<'user' | 'status' | null>(null);
  const [user, setUser] = useState<UserRow>();
  const [history, setHistory] = useState<UserRow>();

  const [menu, setMenu] = useState('');
  const [hidden, setHidden] = useState<string[]>([]);
  const grants = account.capabilities;
  const canHistory = grants.includes('*') || grants.includes('audit.view');
  const actionsWidth = canHistory ? 200 : 118;
  const canAssign = (role: Role) =>
    grants.includes('*') || role.codes.every((code) => grants.includes(code));
  const canEdit = (row: UserRow) =>
    data.roles.filter((role) => row.roleIds.includes(role.id)).every(canAssign);
  useEffect(() => {
    if (pending) return;
    let active = true;
    setLoading(true);
    setError('');
    const timer = setTimeout(
      async () => {
        try {
          const result = await listUsers(query);
          if (active) {
            if (!result.users.length && query.page > 1)
              setQuery({ ...query, page: query.page - 1 });
            else setData(result);
          }
        } catch (e) {
          if (active) setError(message(e));
        } finally {
          if (active) setLoading(false);
        }
      },
      query.search ? 150 : 0,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pending, query, revision, canUsers]);
  function update(change: Partial<Query>) {
    setQuery({ ...query, page: 1, ...change });
  }
  function editUser(row?: UserRow) {
    setMenu('');
    setUser(row);
    setModal('user');
  }
  const close = () => setModal(null);
  function sort(key: 'name' | 'email' | 'phone', title: string) {
    return (
      <button
        onClick={() =>
          update({
            sort: key,
            direction:
              query.sort === key && query.direction === 'asc' ? 'desc' : 'asc',
          })
        }
      >
        {title}
        {query.sort === key &&
          (query.direction === 'asc' ? <ChevronDown /> : <ChevronUp />)}
      </button>
    );
  }
  function toggle(key: string) {
    setMenu(menu === key ? '' : key);
  }
  const placeholder = pending || (loading && !resultData && !error);
  const visible = columns.filter((c) => !hidden.includes(c));
  return (
    <div
      className="team"
      data-placeholder={placeholder || undefined}
      inert={placeholder}
      aria-busy={loading}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setMenu('');
      }}
      onClick={(e) => {
        if (
          !(e.target as Element).closest('.team-options:not(.directory-filter)')
        )
          setMenu('');
      }}
    >
      <div className="team-crumb">
        Users <ChevronRight /> List
      </div>
      <div className="team-bar">
        <div>
          <h1>
            <span>Users &amp; Roles</span>
          </h1>
          <p>
            <span>
              Internal team members and the roles assigned to them. Inactive
              users cannot sign in.
            </span>
          </p>
        </div>
        <div className="team-actions">
          {canRoles && (
            <button onClick={() => navigate('/admin/users/roles')}>
              <Settings />
              Manage Roles
            </button>
          )}
          {canUsers && (
            <button className="team-primary" onClick={() => editUser()}>
              <Plus />
              New User
            </button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert">
          {error} <button onClick={() => reload((v) => v + 1)}>Retry</button>
        </p>
      )}
      {canUsers && (
        <section className="directory">
          <div className="team-tabs">
            {(['active', 'inactive'] as const).map((status) => (
              <button
                key={status}
                aria-pressed={query.status === status}
                onClick={() => update({ status })}
              >
                {status === 'active' ? <CheckCircle2 /> : <Ban />}
                {status === 'active' ? 'Active' : 'Inactive'}
              </button>
            ))}
          </div>
          <div className="team-tools">
            <label>
              <Search />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search users"
                value={query.search}
                onChange={(e) => update({ search: e.target.value })}
              />
            </label>
            <Filters
              fields={[
                {
                  label: 'Role',
                  value: query.role,
                  options: [
                    ['', 'All roles'],
                    ...data.roles.map((r) => [r.id, r.name] as const),
                  ],
                },
                {
                  label: 'Phone',
                  value: query.phone,
                  options: [
                    ['all', 'All users'],
                    ['present', 'Has phone number'],
                    ['missing', 'No phone number'],
                  ],
                },
              ]}
              apply={([role, phone]) =>
                update({ role, phone: phone as Query['phone'] })
              }
            />
            <div className="team-options">
              <button
                aria-label="Choose columns"
                aria-expanded={menu === 'columns'}
                onClick={() => toggle('columns')}
              >
                <Columns3 />
              </button>
              {menu === 'columns' && (
                <div>
                  {columns
                    .filter((c) => c !== 'Name')
                    .map((c) => (
                      <label key={c}>
                        <input
                          type="checkbox"
                          checked={!hidden.includes(c)}
                          onChange={() =>
                            setHidden(
                              hidden.includes(c)
                                ? hidden.filter((h) => h !== c)
                                : [...hidden, c],
                            )
                          }
                        />
                        {c}
                      </label>
                    ))}
                </div>
              )}
            </div>
            <button
              aria-label="Export CSV"
              title="Export CSV"
              onClick={async () => {
                try {
                  exportCsv(await listUsers({ ...query, export: 'csv' }));
                } catch (e) {
                  setError(message(e));
                }
              }}
            >
              <Download />
            </button>
          </div>
          <div className="team-scroll">
            <table
              className="user-list"
              style={{
                minWidth: visible.reduce((n, c) => n + widths[c], actionsWidth),
              }}
            >
              <colgroup>
                {visible.map((c) => (
                  <col key={c} style={{ width: widths[c] }} />
                ))}
                <col style={{ width: actionsWidth }} />
              </colgroup>
              <thead>
                <tr>
                  {columns.map(
                    (c) =>
                      !hidden.includes(c) && (
                        <th key={c}>
                          {c === 'Name'
                            ? sort('name', c)
                            : c === 'Email'
                              ? sort('email', c)
                              : c === 'Phone'
                                ? sort('phone', c)
                                : c}
                        </th>
                      ),
                  )}
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody aria-busy={loading}>
                {loading && (
                  <SkeletonRows
                    columns={[...visible, 'Actions']}
                    count={resultData?.users.length}
                    history={canHistory}
                  />
                )}
                {!loading &&
                  data.users.map((row) => (
                    <tr key={row.id}>
                      {!hidden.includes('Photo') && (
                        <td>
                          <span className="team-avatar">
                            {row.name
                              .trim()
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((w) => w[0])
                              .join('')
                              .toUpperCase()}
                          </span>
                        </td>
                      )}
                      <td>{row.name}</td>
                      {!hidden.includes('Email') && <td>{row.email}</td>}
                      {!hidden.includes('Roles') && (
                        <td>
                          {names(row, data.roles).map((name) => (
                            <span className="team-tag" key={name}>
                              {name}
                            </span>
                          ))}
                        </td>
                      )}
                      {!hidden.includes('Phone') && <td>{row.phone || '—'}</td>}
                      {!hidden.includes('Last Login') && (
                        <td>
                          {row.lastLogin ? (
                            <time dateTime={row.lastLogin}>
                              {new Date(row.lastLogin).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })}
                            </time>
                          ) : (
                            '—'
                          )}
                        </td>
                      )}
                      <td>
                        <div className="team-actions">
                          {canEdit(row) && (
                            <button onClick={() => editUser(row)}>
                              <SquarePen />
                              Edit
                            </button>
                          )}
                          {canHistory && (
                            <button
                              className="view-history"
                              onClick={() => setHistory(row)}
                            >
                              <Clock3 />
                              History
                            </button>
                          )}
                          {canEdit(row) && row.id !== account.id && (
                            <button
                              aria-label={'Change status for ' + row.name}
                              title="Change status"
                              onClick={() => {
                                setUser(row);
                                setModal('status');
                              }}
                            >
                              <EllipsisVertical />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {!loading && !error && !data.users.length && (
            <div className="team-empty">No {query.status} users found.</div>
          )}
          {!loading && !error && (
            <Pagination query={query} total={data.total} update={update} />
          )}
        </section>
      )}
      {history && (
        <HistoryDrawer
          entity="User"
          record={history}
          load={userHistory}
          close={() => setHistory(undefined)}
        />
      )}
      {modal === 'status' && user && (
        <Modal title={user.name} close={close}>
          <button onClick={() => editUser({ ...user, enabled: !user.enabled })}>
            {user.enabled ? 'Deactivate user' : 'Activate user'}
          </button>
        </Modal>
      )}
      {modal === 'user' && (
        <UserEditor
          user={user}
          roles={data.roles}
          grants={grants}
          close={close}
          saved={() => {
            close();
            reload((v) => v + 1);
          }}
        />
      )}
    </div>
  );
}
