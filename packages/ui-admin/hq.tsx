'use client';
import { Brand } from './brand';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Bell,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardCheck,
  LayoutGrid,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Package,
  PanelLeft,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Sun,
  UserRound,
  Wallet,
  X,
  UsersRound,
  MapPin,
  Truck,
  Receipt,
  Boxes,
  Clock,
  FolderTree,
  ListChecks,
  PackageCheck,
  Percent,
  CreditCard,
  ArrowRightLeft,
  Tags,
  BookOpen,
  FileText,
  Warehouse,
  Layers,
  Banknote,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';

const sections: { title: string; items: [string, LucideIcon][] }[] = [
  {
    title: 'Operations',
    items: [
      ['Approvals', ClipboardCheck],
      ['Outlets', Store],
      ['Outlet Groups', FolderTree],
      ['Orders', ShoppingBag],
      ['Packing', Package],
      ['Dispatch', Truck],
      ['GRN Review', PackageCheck],
    ],
  },
  {
    title: 'Finance',
    items: [
      ['Receivables', Wallet],
      ['Taxes', Percent],
      ['Payment Terms', CreditCard],
    ],
  },
  {
    title: 'Reports',
    items: [
      ['Inventory', Boxes],
      ['Activity Log', Clock],
      ['Notification Log', Bell],
    ],
  },
  {
    title: 'Administration',
    items: [
      ['Users & Roles', UsersRound],
      ['Fleet', Truck],
      ['Locations', MapPin],
      ['Operation Types', ArrowRightLeft],
      ['Settings', Settings],
    ],
  },
  {
    title: 'Outlet access',
    items: [
      ['Owners', UserRound],
      ['Devices', Monitor],
    ],
  },
  {
    title: 'Billing',
    items: [
      ['Invoices', Receipt],
      ['Credit Notes', FileText],
      ['Payments', Banknote],
      ['Credit Limits', SlidersHorizontal],
      ['POS Reconciliation', ListChecks],
      ['Reports', ChartNoAxesCombined],
    ],
  },
  {
    title: 'Catalogue',
    items: [
      ['Categories', LayoutGrid],
      ['Products', BookOpen],
      ['Price Lists', Tags],
    ],
  },
  {
    title: 'Inventory',
    items: [
      ['Stock on Hand', Warehouse],
      ['Lots and Expiry', Layers],
      ['Transfers', ArrowRightLeft],
      ['Stock Counts', ListChecks],
      ['Waste Log', ClipboardCheck],
    ],
  },
];

function Navigation({
  openUsers,
  showUsers,
  usersActive,
  search,
}: {
  showUsers: boolean;
  usersActive: boolean;
  openUsers: () => void;
  search: string;
}) {
  const query = search.trim().toLowerCase();
  const active = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (usersActive && !query)
      active.current?.scrollIntoView({ block: 'center' });
  }, [usersActive, query]);
  const groups = sections
    .map((group) => ({
      ...group,
      items: group.items.filter(
        ([name]) =>
          (name !== 'Users & Roles' || showUsers) &&
          (group.title + ' ' + name).toLowerCase().includes(query),
      ),
    }))
    .filter((group) => group.items.length);
  return (
    <nav aria-label="HQ navigation">
      {!groups.length && <p role="status">No matching items</p>}
      {groups.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          {group.items.map(([name, Icon]) =>
            name === 'Users & Roles' ? (
              <a
                ref={active}
                key={name}
                className="hq-row"
                href="/admin/users"
                onClick={(e) => {
                  if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
                  e.preventDefault();
                  openUsers();
                }}
                title={name}
                aria-current={usersActive ? 'page' : undefined}
              >
                <Icon />
                <span>{name}</span>
              </a>
            ) : (
              <button
                key={name}
                className="hq-row"
                disabled
                title={name + ' · Coming soon'}
                aria-label={name}
              >
                <Icon />
                <span>{name}</span>
              </button>
            ),
          )}
        </section>
      ))}
    </nav>
  );
}

const themes = [
  { label: 'Light', icon: Sun },
  { label: 'Dark', icon: Moon },
  { label: 'System', icon: Monitor },
] as const;
type Theme = (typeof themes)[number]['label'];
type LayoutProps = {
  showUsers: boolean;
  usersActive: boolean;
  account: { id: string; name: string; email: string; roles: string[] };
  navigate: (path: string) => void;
  onLogout: () => Promise<void>;
  children?: ReactNode;
};
export function HqLayout({
  navigate,
  account,
  onLogout,
  children,
  showUsers,
  usersActive,
}: LayoutProps) {
  const [search, setSearch] = useState('');
  const navigation = (
    <Navigation
      openUsers={() => {
        drawer.current?.close();
        navigate('/admin/users');
      }}
      showUsers={showUsers}
      usersActive={usersActive}
      search={search}
    />
  );
  const menuSearch = (
    <label className="hq-search">
      <Search />
      <input
        aria-label="Search menu"
        type="search"
        placeholder="Search menu"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCollapsed(false);
        }}
      />
    </label>
  );
  const { name, email, roles } = account;
  const preferenceKey = 'hq.theme.' + account.id;
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(preferenceKey);
      return themes.find((option) => option.label === saved)?.label ?? 'System';
    } catch {
      return 'System';
    }
  });
  const profile = useRef<HTMLDialogElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [popup, setPopup] = useState<'account' | 'notifications' | null>(null);
  const [failed, setFailed] = useState(false);
  const tools = useRef<HTMLDivElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  useEffect(() => {
    if (!popup) return;
    function outside(event: Event) {
      if (!tools.current?.contains(event.target as Node)) setPopup(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') setPopup(null);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [popup]);

  return (
    <div className="hq" data-theme={theme}>
      <header>
        <button
          className="hq-mobile"
          aria-label="Open menu"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu />
        </button>
        <div className="hq-brand">
          <Brand />
        </div>
        <button
          className="hq-toggle"
          aria-label="Toggle sidebar"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
        >
          <PanelLeft />
        </button>
        <span className="hq-title">Head Office</span>
        <div className="hq-tools" ref={tools}>
          {menuSearch}
          <button
            aria-label="Notifications"
            aria-expanded={popup === 'notifications'}
            onClick={() =>
              setPopup(popup === 'notifications' ? null : 'notifications')
            }
          >
            <Bell />
          </button>
          <button
            className="hq-profile"
            aria-label="Account menu"
            aria-expanded={popup === 'account'}
            onClick={() => setPopup(popup === 'account' ? null : 'account')}
          >
            <span className="hq-avatar">{initials}</span>
            <span>{name}</span>
            <ChevronDown />
          </button>
          {popup === 'notifications' && (
            <section className="hq-popover">
              <strong>Notifications</strong>
              <p>No notifications yet</p>
            </section>
          )}
          {popup === 'account' && (
            <section className="hq-popover">
              <strong>{name}</strong>
              <button
                onClick={() => {
                  setPopup(null);
                  profile.current?.showModal();
                }}
              >
                <UserRound />
                My Profile
              </button>
              <fieldset className="hq-theme">
                <legend>Theme</legend>
                {themes.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    aria-pressed={theme === label}
                    onClick={() => {
                      setTheme(label);
                      try {
                        localStorage.setItem(preferenceKey, label);
                      } catch {
                        // The theme still works when browser storage is unavailable.
                      }
                    }}
                  >
                    <Icon />
                    {label}
                  </button>
                ))}
              </fieldset>
              <button
                className="hq-signout"
                onClick={async () => {
                  try {
                    await onLogout();
                  } catch {
                    setFailed(true);
                  }
                }}
              >
                <LogOut />
                Sign out
              </button>
              {failed && <p role="alert">Sign out failed. Please try again.</p>}
            </section>
          )}
        </div>
      </header>
      <aside className={collapsed ? 'hq-compact' : undefined}>
        {navigation}
      </aside>
      <dialog
        className="hq-profile-dialog"
        ref={profile}
        aria-labelledby="profile-heading"
      >
        <div>
          <button
            aria-label="Close profile"
            onClick={() => profile.current?.close()}
          >
            <X />
          </button>
          <h2 id="profile-heading">My Profile</h2>
          <dl>
            <dt>Name</dt>
            <dd>{name}</dd>
            <dt>Email address</dt>
            <dd>{email}</dd>
            <dt>Roles</dt>
            <dd>{roles.join(', ') || 'No roles assigned'}</dd>
          </dl>
        </div>
      </dialog>
      <dialog
        ref={drawer}
        aria-label="HQ menu"
        onClick={(e) => {
          if (e.target === e.currentTarget) drawer.current?.close();
        }}
      >
        <div>
          <button
            aria-label="Close menu"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
          {menuSearch}
          {navigation}
        </div>
      </dialog>
      <main aria-label="HQ workspace">{children}</main>
    </div>
  );
}
