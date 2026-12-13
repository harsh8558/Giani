import type { ReactNode } from 'react';
import { Portal } from '../../features/auth/portal';
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Portal panel="admin">{children}</Portal>;
}
