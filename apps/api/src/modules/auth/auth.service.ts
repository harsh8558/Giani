import {
  Injectable,
  UnauthorizedException,
  OnModuleDestroy,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient, Prisma, RefreshToken } from '@prisma/client';
import { hash, verify } from '@node-rs/argon2';
import { randomBytes, createHash } from 'node:crypto';
import type { Login } from '@gianis/validators/auth';

export const accessSeconds = 15 * 60;
export const refreshSeconds = 7 * 86400;
const digest = (value: string) =>
  createHash('sha256').update(value).digest('hex');
const expired = () => new UnauthorizedException({ code: 'SESSION_INVALID' });

@Injectable()
export class Database extends PrismaClient implements OnModuleDestroy {
  async onModuleDestroy() {
    await this.$disconnect();
  }
}

@Injectable()
export class AuthService {
  private readonly dummyHash = hash(randomBytes(32));
  constructor(
    private readonly db: Database,
    private readonly jwt: JwtService,
  ) {}

  async login(input: Login) {
    const where = { email: input.email };
    const account =
      input.panel === 'admin'
        ? await this.db.user.findUnique({ where })
        : await this.db.owner.findUnique({ where });
    const valid = await verify(
      account?.passwordHash ?? (await this.dummyHash),
      input.password,
    );
    if (!account?.enabled || !valid)
      throw new UnauthorizedException({ code: 'INVALID_CREDENTIALS' });
    const ids =
      input.panel === 'admin'
        ? { userId: account.id, ownerId: null }
        : { ownerId: account.id, userId: null };
    return this.db.$transaction((tx) => this.issue(tx, ids, 'login'));
  }

  private async issue(
    tx: Prisma.TransactionClient,
    ids: Pick<RefreshToken, 'userId' | 'ownerId'>,
    action: string,
  ) {
    const refresh = randomBytes(32).toString('hex');
    const row = await tx.refreshToken.create({
      data: {
        userId: ids.userId,
        ownerId: ids.ownerId,
        tokenHash: digest(refresh),
        expiresAt: new Date(Date.now() + refreshSeconds * 1000),
      },
    });
    await this.audit(tx, row, action);
    return {
      refresh,
      access: this.jwt.sign({ sid: row.id }, { expiresIn: accessSeconds }),
    };
  }

  private async audit(
    tx: Prisma.TransactionClient,
    row: RefreshToken,
    action: string,
  ) {
    await tx.auditLog.create({
      data: {
        actorType: row.userId ? 'User' : 'Owner',
        actorId: row.userId ?? row.ownerId!,
        entity: 'RefreshToken',
        entityId: row.id,
        action,
      },
    });
  }

  async consume(refresh: string, action: 'refresh' | 'logout') {
    return this.db.$transaction(async (tx) => {
      const where = {
        tokenHash: digest(refresh),
        revokedAt: null,
        expiresAt: { gt: new Date() },
      };
      const row = await tx.refreshToken.findFirst({
        where,
        include: {
          user: { select: { enabled: true } },
          owner: { select: { enabled: true } },
        },
      });
      if (!row || !(row.user?.enabled || row.owner?.enabled)) throw expired();
      const revoked = await tx.refreshToken.updateMany({
        where,
        data: { revokedAt: new Date() },
      });
      if (revoked.count !== 1) throw expired();
      await this.audit(tx, row, action === 'logout' ? 'logout' : 'rotate');
      if (action === 'refresh') return this.issue(tx, row, 'refresh');
    });
  }

  async principal(access: string) {
    let sid: string;
    try {
      sid = this.jwt.verify<{ sid: string }>(access, {
        algorithms: ['HS256'],
      }).sid;
      if (!sid) throw expired();
    } catch {
      throw expired();
    }
    const session = await this.db.refreshToken.findFirst({
      where: { id: sid, revokedAt: null, expiresAt: { gt: new Date() } },
      select: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            enabled: true,
            roles: {
              select: {
                role: {
                  select: {
                    name: true,
                    capabilities: { select: { capabilityCode: true } },
                  },
                },
              },
            },
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            enabled: true,
            outlets: {
              where: { outlet: { enabled: true } },
              select: { outletId: true },
            },
          },
        },
      },
    });
    if (session?.user?.enabled) {
      const { id, name, roles } = session.user;
      const grants = roles.flatMap(({ role }) =>
        role.capabilities
          .map((c) => c.capabilityCode)
          .filter((code) => code !== '*' || role.name === 'Main Admin'),
      );
      return {
        id,
        name,
        panel: 'admin' as const,
        email: session.user.email,
        roles: roles.map(({ role }) => role.name),
        capabilities: [...new Set(grants)],
        outletIds: [] as string[],
      };
    }
    if (session?.owner?.enabled) {
      const { id, name, outlets } = session.owner;
      return {
        id,
        name,
        panel: 'franchise' as const,
        capabilities: [] as string[],
        outletIds: outlets.map((o) => o.outletId),
      };
    }
    throw expired();
  }

  async outlet(id: string) {
    return this.db.outlet.findUnique({
      where: { id, enabled: true },
      select: { id: true, name: true },
    });
  }
}
export type Principal = Awaited<ReturnType<AuthService['principal']>>;
