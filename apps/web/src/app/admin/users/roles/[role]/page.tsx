import { TeamPage } from '../../../../../features/auth/portal';
export default async function RolesPage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  return <TeamPage rolePage={role} />;
}
