'use client';
import { HistoryDrawer } from './history';
import { Filters, Pagination } from './directory-tools';
import { SkeletonRows } from './skeleton';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Clock3,
  Download,
  Plus,
  Search,
  SquarePen,
} from 'lucide-react';
import {
  roleDirectory,
  roleHistory,
  listRoles,
} from '@gianis/api-client/users';
import {
  permissions,
  type Role,
  type RoleQuery,
  type RoleDirectory,
} from '@gianis/validators/users';
import { downloadCsv, message } from './users';
import { RoleForm, tabs } from './role-form';

const base = '/admin/users/roles';

const labels = {
  name: 'Name',
  description: 'Description',
  capabilities: 'Capabilities',
  users: 'Users',
};
const fields = Object.keys(labels) as RoleQuery['sort'][];
type Props = {
  pending?: boolean;
  page: string;
  grants: string[];
  navigate: (path: string) => void;
};
export function Roles({ page, grants, navigate: to, pending = false }: Props) {
  const [query, setQuery] = useState<RoleQuery>({
    search: '',
    sort: 'name',
    direction: 'asc',
    page: 1,
    filter: 'all',
    capability: '',
    perPage: '10',
  });
  const [data, setData] = useState<RoleDirectory>();
  const [role, setRole] = useState<Role>();
  const [history, setHistory] = useState<Role>();
  const [loading, setLoading] = useState(page !== 'new');
  const [error, setError] = useState('');
  const allowed = (code: string) =>
    grants.includes('*') || grants.includes(code);
  const editable = (r: Role) =>
    r.name !== 'Main Admin' &&
    r.codes.every((c) => allowed(c) && permissions.some((p) => p === c));
  const list = page === 'list';
  useEffect(() => {
    if (pending || page === 'new') return;
    let active = true;
    setLoading(true);
    setError('');
    const timer = setTimeout(
      async () => {
        try {
          if (list) {
            const result = await roleDirectory(query);
            if (active) setData(result);
          } else {
            const found = (await listRoles()).find((r) => r.id === page);
            if (!found) throw Error('Role not found.');
            if (active) setRole(found);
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
  }, [pending, page, list, query]);
  function update(change: Partial<RoleQuery>) {
    setQuery({ ...query, page: 1, ...change });
  }
  async function csv() {
    try {
      const result = await roleDirectory({ ...query, export: 'csv' });
      downloadCsv(
        [
          Object.values(labels),
          ...result.roles.map((r) => fields.map((f) => String(r[f] ?? ''))),
        ],
        'hq-roles.csv',
      );
    } catch (e) {
      setError(message(e));
    }
  }
  const historyButton = (r: Role) =>
    allowed('audit.view') && (
      <button onClick={() => setHistory(r)}>
        <Clock3 />
        History
      </button>
    );
  const placeholder = pending || (loading && !data && !error);
  return (
    <div
      className="team role-page"
      data-placeholder={placeholder || undefined}
      inert={placeholder}
      aria-busy={loading || pending}
    >
      <div className="team-crumb">
        <button onClick={() => to('/admin/users')}>Users</button>
        <ChevronRight />
        <button onClick={() => to(base)}>Roles</button>
        <ChevronRight />
        {list ? (
          'List'
        ) : page === 'new' ? (
          'Create'
        ) : (
          <>
            {role?.name ?? 'Edit Role'}
            <ChevronRight />
            Edit
          </>
        )}
      </div>
      <div className="team-bar">
        <div>
          <h1>
            <span>
              {list
                ? 'Roles & Capabilities'
                : page === 'new'
                  ? 'New Role'
                  : (role?.name ?? 'Edit Role')}
            </span>
          </h1>
          <p>
            <span>
              {list
                ? 'Create roles by grouping capabilities, then assign them to users. Users get the combined permissions of all their roles.'
                : 'Choose what users with this role can do. Saving changes updates permissions for everyone assigned to the role.'}
            </span>
          </p>
        </div>
        <div className="team-actions">
          {list ? (
            <>
              {allowed('user.manage') && (
                <button onClick={() => to('/admin/users')}>
                  <ArrowLeft />
                  Back to Users
                </button>
              )}
              <button
                className="team-primary"
                onClick={() => to(base + '/new')}
              >
                <Plus />
                New Role
              </button>
            </>
          ) : (
            <>
              {role
                ? historyButton(role)
                : placeholder &&
                  page !== 'new' &&
                  allowed('audit.view') && (
                    <button>
                      <Clock3 />
                      History
                    </button>
                  )}
              <button onClick={() => to(base)}>
                <ArrowLeft />
                Back to Roles
              </button>
            </>
          )}
        </div>
      </div>
      {error && (
        <p role="alert">
          {error} <button onClick={() => setQuery({ ...query })}>Retry</button>
        </p>
      )}
      {list ? (
        <>
          <div className="role-stats">
            {[
              ['Total Roles', data?.all ?? '—'],
              ['Total Capabilities', permissions.length],
              ['Capability Tabs', Object.keys(tabs).length],
            ].map(([name, n]) => (
              <div className="directory" key={name}>
                <span>{name}</span>
                <strong>{n}</strong>
              </div>
            ))}
          </div>
          <section className="directory">
            <div className="team-tools">
              <label>
                <Search />
                <input
                  type="search"
                  placeholder="Search"
                  aria-label="Search roles"
                  value={query.search}
                  onChange={(e) => update({ search: e.target.value })}
                />
              </label>
              <Filters
                fields={[
                  {
                    label: 'Assignment',
                    value: query.filter,
                    options: [
                      ['all', 'All roles'],
                      ['assigned', 'Assigned'],
                      ['unassigned', 'Unassigned'],
                    ],
                  },
                  {
                    label: 'Capability',
                    value: query.capability,
                    options: [
                      ['', 'All capabilities'],
                      ...permissions.map((c) => [c, c] as const),
                    ],
                  },
                ]}
                apply={([filter, capability]) =>
                  update({
                    filter: filter as RoleQuery['filter'],
                    capability: capability as RoleQuery['capability'],
                  })
                }
              />

              <button
                aria-label="Export roles"
                title="Export CSV"
                onClick={csv}
              >
                <Download />
              </button>
            </div>
            <div className="team-scroll">
              <table className="role-list">
                <colgroup>
                  <col style={{ width: '22%' }} />
                  <col />
                  <col style={{ width: 146 }} />
                  <col style={{ width: 94 }} />
                  <col style={{ width: 178 }} />
                </colgroup>
                <thead>
                  <tr>
                    {fields.map((f) => (
                      <th key={f}>
                        <button
                          onClick={() =>
                            update({
                              sort: f,
                              direction:
                                query.sort === f && query.direction === 'asc'
                                  ? 'desc'
                                  : 'asc',
                            })
                          }
                        >
                          {labels[f]}
                          {query.sort === f && query.direction === 'asc' ? (
                            <ChevronUp />
                          ) : (
                            <ChevronDown />
                          )}
                        </button>
                      </th>
                    ))}
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody aria-busy={loading}>
                  {loading && (
                    <SkeletonRows
                      columns={[
                        'Name',
                        'Description',
                        'Capabilities',
                        'Users',
                        'Actions',
                      ]}
                      count={data?.roles.length}
                      history={allowed('audit.view')}
                    />
                  )}
                  {!loading &&
                    data?.roles.map((r) => (
                      <tr key={r.id}>
                        <td>{r.name}</td>
                        <td>{r.description || '—'}</td>
                        <td>{r.capabilities}</td>
                        <td>{r.users}</td>
                        <td>
                          <div className="team-actions">
                            {editable(r) && (
                              <button onClick={() => to(base + '/' + r.id)}>
                                <SquarePen />
                                Edit
                              </button>
                            )}
                            {historyButton(r)}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {!loading && data && !data.total && (
              <div className="team-empty">No matching roles.</div>
            )}
            {data && !loading && (
              <Pagination query={query} total={data.total} update={update} />
            )}
          </section>
        </>
      ) : role && !editable(role) ? (
        <p role="alert">This role cannot be edited.</p>
      ) : (
        (page === 'new' || role || placeholder) && (
          <RoleForm
            key={role?.id ?? page + '-pending'}
            editing={page !== 'new'}
            role={role}
            grants={grants}
            done={() => to(base)}
          />
        )
      )}
      {history && (
        <HistoryDrawer
          entity="Role"
          load={roleHistory}
          record={history}
          close={() => setHistory(undefined)}
        />
      )}
    </div>
  );
}
