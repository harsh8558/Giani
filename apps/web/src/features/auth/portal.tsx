'use client';
import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useContext,
  type ReactNode,
  useEffect,
  useState,
} from 'react';
import {
  currentAccount,
  login,
  logout,
  type Account,
} from '@gianis/api-client/auth';
import { LoginForm, AccountView, PortalFrame } from '@gianis/ui-admin/login';
import { HqLayout } from '@gianis/ui-admin/hq';
import { Users } from '@gianis/ui-admin/users';

import { Roles } from '@gianis/ui-admin/roles';
type Admin = Extract<Account, { panel: 'admin' }>;
const AdminContext = createContext<Admin | null>(null);
function can(account: Admin, code: string) {
  return (
    account.capabilities.includes('*') || account.capabilities.includes(code)
  );
}
export function TeamLoading() {
  const path = usePathname();
  const rolePage = path.split('/admin/users/roles')[1];
  return (
    <TeamPage
      pending
      rolePage={
        rolePage === undefined ? undefined : rolePage.slice(1) || 'list'
      }
    />
  );
}
export function TeamPage({
  rolePage,
  pending = false,
}: {
  rolePage?: string;
  pending?: boolean;
}) {
  const account = useContext(AdminContext);
  const router = useRouter();
  if (!account) return null;
  const canUsers = can(account, 'user.manage');
  const canRoles = can(account, 'role.manage');
  if (rolePage || !canUsers)
    return canRoles ? (
      <Roles
        key={rolePage ?? 'list'}
        page={rolePage ?? 'list'}
        grants={account.capabilities}
        navigate={router.push}
        pending={pending}
      />
    ) : (
      <p role="alert">Access denied</p>
    );
  return (
    <Users
      account={account}
      canUsers={canUsers}
      canRoles={canRoles}
      navigate={router.push}
      pending={pending}
    />
  );
}
export function Portal({
  panel,
  children,
}: {
  panel: Account['panel'];
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [account, setAccount] = useState<Account | null | undefined>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const user = await currentAccount();
        if (active) {
          if (user && user.panel !== panel) {
            window.location.replace('/' + user.panel);
            return;
          }
          setAccount(user);
          setError(false);
        }
      } catch {
        if (active) setError(true);
      }
    }
    void check();
    window.addEventListener('focus', check);
    return () => {
      active = false;
      window.removeEventListener('focus', check);
    };
  }, [panel]);
  async function signOut() {
    await logout();
    setAccount(null);
  }
  if (!error && panel === 'admin' && account?.panel === 'admin') {
    return (
      <HqLayout
        key={account.id}
        account={account}
        onLogout={signOut}
        usersActive={pathname.startsWith('/admin/users')}
        showUsers={can(account, 'user.manage') || can(account, 'role.manage')}
        navigate={router.push}
      >
        <AdminContext.Provider value={account}>
          {children}
        </AdminContext.Provider>
      </HqLayout>
    );
  }
  return (
    <PortalFrame>
      {error ? (
        <div role="alert">
          Could not reach the server.{' '}
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      ) : account === undefined ? (
        <p role="status">Checking your session…</p>
      ) : account ? (
        <AccountView
          panel={account.panel}
          name={account.name}
          onLogout={signOut}
        />
      ) : (
        <LoginForm
          panel={panel}
          onLogin={async (values) => {
            const message = await login(values);
            if (message) return message;
            const user = await currentAccount();
            if (!user)
              return 'Your session could not be started. Please try again.';
            setAccount(user);
            return null;
          }}
        />
      )}
    </PortalFrame>
  );
}
