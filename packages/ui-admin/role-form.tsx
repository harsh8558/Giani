'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Check,
  Eye,
  Search,
  Box,
  Tag,
  Building2,
  ShoppingBag,
  FileText,
  Users,
  Shield,
} from 'lucide-react';
import { saveRole } from '@gianis/api-client/users';
import {
  permissions,
  roleSchema,
  type Role,
  type RoleInput,
} from '@gianis/validators/users';
import { message } from './users';
export const tabs = {
  Catalogue: { product: 'Products', pricing: 'Price Lists', tax: 'Taxes' },
  Procurement: { grn: 'GRN Review', transfer: 'Transfers' },
  Inventory: {
    inventory: 'Inventory',
    lot: 'Lots',
    count: 'Stock Counts',
    waste: 'Waste Log',
  },
  'Outlets & Orders': {
    outlet: 'Outlets',
    owner: 'Owners',
    device: 'Devices',
    order: 'Orders',
  },
  Finance: {
    payment: 'Payments',
    invoice: 'Invoices',
    creditnote: 'Credit Notes',
    creditlimit: 'Credit Limits',
    reconciliation: 'POS Reconciliation',
  },
  Reports: { report: 'Reports', audit: 'Activity Log' },
  Administration: { user: 'Users', role: 'Roles', settings: 'Settings' },
};
type Tab = keyof typeof tabs;
type Code = RoleInput['codes'][number];
const icons = {
  Catalogue: Tag,
  Procurement: ShoppingBag,
  Inventory: Box,
  'Outlets & Orders': Building2,
  Finance: FileText,
  Reports: Users,
  Administration: Shield,
};
const action = (code: string) =>
  code.split('.')[1].replace(/^./, (c) => c.toUpperCase());
export function RoleForm({
  editing,
  role,
  grants,
  done,
}: {
  editing: boolean;
  role?: Role;
  grants: string[];
  done: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<{ name: string; description: string }>({
    defaultValues: {
      name: role?.name ?? '',
      description: role?.description ?? '',
    },
  });
  const [selected, setSelected] = useState(
    () => new Set(permissions.filter((c) => role?.codes.includes(c))),
  );
  const [tab, setTab] = useState<Tab>('Catalogue');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const can = (c: Code) => grants.includes('*') || grants.includes(c);
  const visible = Object.entries(tabs[tab])
    .map(([key, title]) => ({
      title,
      codes: permissions.filter((c) => c.startsWith(key + '.')),
    }))
    .filter((row) =>
      row.title.toLowerCase().includes(search.trim().toLowerCase()),
    );
  const batch = visible.flatMap((row) => row.codes).filter(can);
  const Icon = icons[tab];
  function change(codes: Code[], mode: 'all' | 'clear' | 'read') {
    const next = new Set(selected);
    for (const code of codes)
      if (can(code)) {
        if (mode === 'all' || (mode === 'read' && code.endsWith('.view')))
          next.add(code);
        else next.delete(code);
      }
    setSelected(next);
  }
  const submit = handleSubmit(async (values) => {
    const result = roleSchema.safeParse({
      ...values,
      id: role?.id,
      codes: [...selected],
    });
    if (!result.success) {
      setError(
        values.name.trim()
          ? result.error.issues[0].message
          : 'Enter a role name.',
      );
      return;
    }
    try {
      await saveRole(result.data);
      done();
    } catch (e) {
      setError(message(e));
    }
  });
  return (
    <form className="role-form" onSubmit={submit}>
      <section className="directory">
        <div className="team-tabs">
          {(Object.keys(tabs) as Tab[]).map((t) => (
            <button
              type="button"
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                setTab(t);
                setSearch('');
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="team-tools">
          <label>
            <Search />
            <input
              type="search"
              aria-label="Search screens"
              placeholder="Search screens"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <button
            type="button"
            disabled={!batch.length}
            onClick={() => change(batch, 'read')}
          >
            <Eye />
            Read Only
          </button>
          <button
            type="button"
            disabled={!batch.length}
            onClick={() => change(batch, 'all')}
          >
            <Check />
            Select All
          </button>
          <button
            type="button"
            disabled={!batch.length}
            onClick={() => change(batch, 'clear')}
          >
            Clear
          </button>
        </div>
        <div className="role-groups">
          {!visible.length && (
            <div className="team-empty">No matching screens.</div>
          )}
          {visible.map(({ title, codes }) => {
            const available = codes.filter(can);
            const count = codes.filter((c) => selected.has(c)).length;
            const all = available.every((c) => selected.has(c));
            return (
              <div key={title} className="role-group">
                <label>
                  <input
                    type="checkbox"
                    aria-label={title}
                    disabled={!available.length}
                    checked={available.length > 0 && all}
                    ref={(el) => {
                      if (el) el.indeterminate = count > 0 && !all;
                    }}
                    onChange={() => change(available, all ? 'clear' : 'all')}
                  />
                  <Icon />
                  {title}
                </label>
                <div>
                  {codes.map((c) => (
                    <button
                      type="button"
                      key={c}
                      title={c}
                      aria-label={title + ' ' + action(c)}
                      aria-pressed={selected.has(c)}
                      disabled={!can(c)}
                      onClick={() =>
                        change([c], selected.has(c) ? 'clear' : 'all')
                      }
                    >
                      {action(c)}
                    </button>
                  ))}
                </div>
                <span>
                  {count}/{codes.length}
                </span>
              </div>
            );
          })}
        </div>
      </section>
      <section className="directory role-general">
        <h2>General</h2>
        <label>
          <span>
            Name <b>*</b>
          </span>
          <input required {...register('name')} />
        </label>
        <label>
          Description
          <textarea rows={3} {...register('description')} />
        </label>
        {error && <p role="alert">{error}</p>}
        <footer>
          <span>{selected.size} selected</span>
          <button type="button" onClick={done}>
            Cancel
          </button>
          <button disabled={isSubmitting} className="team-primary">
            {editing ? 'Save changes' : 'Create role'}
          </button>
        </footer>
      </section>
    </form>
  );
}
