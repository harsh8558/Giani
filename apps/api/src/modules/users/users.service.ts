import {
  Injectable,
  ForbiddenException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { hash } from '@node-rs/argon2';
import {
  permissions,
  type RoleQuery,
  type Query,
  type RoleInput,
  type UserInput,
} from '@gianis/validators/users';
import { recordHistory } from './record-history';
import { Database, Principal } from '../auth/auth.service';

const userFields = {
  id: true,
  name: true,
  email: true,
  enabled: true,
  phone: true,
  roles: { select: { roleId: true } },
} as const;
const roleFields = {
  description: true,
  id: true,
  name: true,
  capabilities: { select: { capabilityCode: true } },
} as const;
const denied = () => new ForbiddenException({ code: 'ACCESS_DENIED' });

export function canDelegate(actor: Principal, codes: string[]) {
  return (
    actor.panel === 'admin' &&
    (actor.capabilities.includes('*') ||
      codes.every((code) => actor.capabilities.includes(code)))
  );
}

@Injectable()
export class UsersService {
  constructor(private readonly db: Database) {}
  async directory(q: RoleQuery) {
    const records = await this.db.role.findMany({
      select: { ...roleFields, _count: { select: { users: true } } },
    });
    const term = q.search.trim().toLowerCase();
    const rows = records
      .map(({ capabilities, _count, ...r }) => {
        const codes = capabilities.map((c) => c.capabilityCode);
        return {
          ...r,
          codes,
          users: _count.users,
          capabilities: codes.includes('*') ? permissions.length : codes.length,
        };
      })
      .filter(
        (r) =>
          (!q.capability ||
            r.codes.includes('*') ||
            r.codes.includes(q.capability)) &&
          (q.filter === 'all' || (q.filter === 'assigned') === r.users > 0) &&
          [r.name, r.description].some((s) => s?.toLowerCase().includes(term)),
      );
    rows.sort((a, b) => {
      const x = a[q.sort] ?? '',
        y = b[q.sort] ?? '';
      const diff =
        typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y));
      return (q.direction === 'asc' ? diff : -diff) || a.id.localeCompare(b.id);
    });
    const pageSize = Number(q.perPage);
    const start = (q.page - 1) * pageSize;
    return {
      all: records.length,
      total: rows.length,
      roles: q.export ? rows : rows.slice(start, start + pageSize),
    };
  }
  async history(actor: Principal, entity: 'User' | 'Role', id: string) {
    if (
      !canDelegate(actor, [
        'audit.view',
        entity === 'User' ? 'user.manage' : 'role.manage',
      ])
    )
      throw denied();
    return recordHistory(this.db, entity, id);
  }
  async roles() {
    const roles = await this.db.role.findMany({
      select: roleFields,
      orderBy: { name: 'asc' },
    });
    return roles.map(({ id, name, description, capabilities }) => ({
      description,
      id,
      name,
      codes: capabilities.map((c) => c.capabilityCode),
    }));
  }
  async list(q: Query) {
    const pageSize = Number(q.perPage);
    const match = { contains: q.search, mode: 'insensitive' as const };
    const where: Prisma.UserWhereInput = {
      phone:
        q.phone === 'all'
          ? undefined
          : q.phone === 'present'
            ? { not: null }
            : null,
      enabled: q.status === 'active',
      roles: q.role ? { some: { roleId: q.role } } : undefined,
      OR: q.search
        ? [
            { name: match },
            { email: match },
            { phone: match },
            { roles: { some: { role: { name: match } } } },
          ]
        : undefined,
    };
    const [total, rows, roles] = await Promise.all([
      this.db.user.count({ where }),
      this.db.user.findMany({
        where,
        select: userFields,
        orderBy: [{ [q.sort]: q.direction }, { id: 'asc' }],
        ...(q.export ? {} : { skip: (q.page - 1) * pageSize, take: pageSize }),
      }),
      this.roles(),
    ]);
    const logins = await this.db.auditLog.groupBy({
      by: ['actorId'],
      where: {
        actorType: 'User',
        actorId: { in: rows.map((u) => u.id) },
        entity: 'RefreshToken',
        action: 'login',
      },
      _max: { createdAt: true },
    });
    const dates = new Map(logins.map((l) => [l.actorId, l._max.createdAt]));
    return {
      total,
      roles,
      users: rows.map(({ roles, ...u }) => ({
        ...u,
        roleIds: roles.map((r) => r.roleId),
        lastLogin: dates.get(u.id) ?? null,
      })),
    };
  }

  private async write(
    actor: Principal,
    entity: 'User' | 'Role',
    save: (tx: Prisma.TransactionClient) => Promise<{
      before: Prisma.InputJsonObject | null;
      after: Prisma.InputJsonObject & { id: string };
    }>,
  ) {
    try {
      return await this.db.$transaction(
        async (tx) => {
          const { before, after } = await save(tx);
          await tx.auditLog.create({
            data: {
              actorType: 'User',
              actorId: actor.id,
              entity,
              entityId: after.id,
              action: before ? 'update' : 'create',
              before: before ?? undefined,
              after,
            },
          });
          return { id: after.id };
        },
        { isolationLevel: 'Serializable' },
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002')
          throw new ConflictException({
            code: 'DUPLICATE_' + entity.toUpperCase(),
          });
        if (error.code === 'P2034')
          throw new ConflictException({ code: 'RETRY' });
      }
      throw error;
    }
  }
  async saveUser(actor: Principal, input: UserInput) {
    const { id, name, email, phone, password, enabled } = input;
    const passwordHash = password
      ? await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 })
      : undefined;
    return this.write(actor, 'User', async (tx) => {
      const before = id
        ? await tx.user.findUnique({ where: { id }, select: userFields })
        : null;
      if (id && !before)
        throw new NotFoundException({ code: 'USER_NOT_FOUND' });
      const roleIds = [...new Set(input.roleIds)];
      const allIds = new Set([
        ...roleIds,
        ...(before?.roles.map((r) => r.roleId) ?? []),
      ]);
      const roles = await tx.role.findMany({
        where: { id: { in: [...allIds] } },
        select: roleFields,
      });
      if (
        roles.length !== allIds.size ||
        !canDelegate(
          actor,
          roles.flatMap((r) => r.capabilities.map((c) => c.capabilityCode)),
        )
      )
        throw denied();
      if (
        actor.id === id &&
        (!enabled || before?.roles.some((r) => !roleIds.includes(r.roleId)))
      )
        throw denied();
      const fields = { name, email, phone: phone || null, enabled };
      const create = roleIds.map((roleId) => ({ roleId }));
      const after = id
        ? await tx.user.update({
            where: { id },
            data: {
              ...fields,
              passwordHash,
              roles: { deleteMany: {}, create },
            },
            select: userFields,
          })
        : await tx.user.create({
            data: { ...fields, passwordHash: passwordHash!, roles: { create } },
            select: userFields,
          });
      if (id && (!enabled || passwordHash)) {
        await tx.refreshToken.updateMany({
          where: { userId: id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
      return { before, after };
    });
  }
  saveRole(actor: Principal, input: RoleInput) {
    return this.write(actor, 'Role', async (tx) => {
      const { id, name } = input;
      const description =
        input.description === undefined ? undefined : input.description || null;
      const before = id
        ? await tx.role.findUnique({ where: { id }, select: roleFields })
        : null;
      if (id && !before)
        throw new NotFoundException({ code: 'ROLE_NOT_FOUND' });
      const codes = [...new Set(input.codes)];
      if (
        before?.name === 'Main Admin' ||
        !canDelegate(actor, [
          ...codes,
          ...(before?.capabilities.map((c) => c.capabilityCode) ?? []),
        ])
      )
        throw denied();
      await tx.capability.createMany({
        data: codes.map((code) => ({ code })),
        skipDuplicates: true,
      });
      const create = codes.map((capabilityCode) => ({ capabilityCode }));
      const after = id
        ? await tx.role.update({
            where: { id },
            data: {
              name,
              description,
              capabilities: { deleteMany: {}, create },
            },
            select: roleFields,
          })
        : await tx.role.create({
            data: { name, description, capabilities: { create } },
            select: roleFields,
          });
      return { before, after };
    });
  }
}
