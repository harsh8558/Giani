import '@gianis/ui-admin/styles.css';
import type { ReactNode } from 'react';
export const metadata = { title: 'Giani ERP', icons: { icon: '/giani.png' } };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
