import type { Prisma, PrismaClient } from '@prisma/client';
import type { HistoryEvent } from '@gianis/validators/users';

type Entity = 'User' | 'Role';
type Snapshot = {
  name?: string;
  description?: string | null;
  email?: string;
  phone?: string | null;
  enabled?: boolean;
  roles?: { roleId: string }[];
  capabilities?: { capabilityCode: string }[];
};

// Only explicitly listed display fields may leave the audit store.
function display(
  entity: Entity,
  value: Prisma.JsonValue,
  roles: Map<string, string>,
) {
  const s = value as Snapshot | null;
  const fields: Record<string, string> = {};
  if (!s) return fields;
  if (s.name !== undefined) fields.Name = s.name;
  if (entity === 'User') {
    if (s.email !== undefined) fields.Email = s.email;
    if (s.phone !== undefined) fields.Phone = s.phone || 'Not set';
    if (s.enabled !== undefined)
      fields.Status = s.enabled ? 'Active' : 'Inactive';
    if (s.roles)
      fields.Roles =
        s.roles
          .map((r) => roles.get(r.roleId) ?? 'Unknown role')
          .sort()
          .join(', ') || 'None';
  } else {
    if (s.description !== undefined)
      fields.Description = s.description || 'Not set';
    if (s.capabilities)
      fields.Capabilities =
        s.capabilities
          .map((c) =>
            c.capabilityCode === '*' ? 'All permissions' : c.capabilityCode,
          )
          .sort()
          .join(', ') || 'None';
  }
  return fields;
}
export async function recordHistory(
  db: PrismaClient,
  entity: Entity,
  id: string,
): Promise<HistoryEvent[]> {
  const events = await db.auditLog.findMany({
    where: {
      entity,
      entityId: id,
      outletId: null,
      action: { in: ['create', 'update'] },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    select: {
      id: true,
      actorType: true,
      actorId: true,
      createdAt: true,
      action: true,
      before: true,
      after: true,
    },
  });
  const actors = [
    ...new Set(
      events
        .filter(
          (e) =>
            e.actorType === 'User' &&
            /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(e.actorId),
        )
        .map((e) => e.actorId),
    ),
  ];
  const [users, roles] = await Promise.all([
    db.user.findMany({
      where: { id: { in: actors } },
      select: { id: true, name: true },
    }),
    entity === 'User'
      ? db.role.findMany({ select: { id: true, name: true } })
      : [],
  ]);
  const names = new Map(users.map((u) => [u.id, u.name]));
  const labels = new Map(roles.map((r) => [r.id, r.name]));
  return events.map((e) => {
    const before = display(entity, e.before, labels),
      after = display(entity, e.after, labels);
    return {
      id: e.id,
      actorId: e.actorId,
      actor:
        e.actorType === 'system'
          ? 'System'
          : (names.get(e.actorId) ?? 'Unknown user'),
      createdAt: e.createdAt.toISOString(),
      action: e.action === 'create' ? 'create' : 'update',
      changes: Object.keys(after)
        .filter((k) => after[k] !== before[k])
        .map((field) => ({
          field,
          before: before[field],
          after: after[field],
        })),
    };
  });
}
