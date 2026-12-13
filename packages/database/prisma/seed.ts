import { PrismaClient } from '@prisma/client';
import { hash } from '@node-rs/argon2';

async function seed() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email && !password) {
    console.info('Admin setup skipped. Set ADMIN_EMAIL and ADMIN_PASSWORD to create the first account.');
    return;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password?.trim()) {
    throw new Error('Invalid admin settings');
  }

  const db = new PrismaClient();
  try {
    const passwordHash = await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
    const result = await db.$transaction(async (tx) => {
      // Serialize first-run checks, including simultaneous seeds with different emails.
      await tx.$executeRaw`LOCK TABLE hq_users IN SHARE ROW EXCLUSIVE MODE`;
      if (await tx.user.findFirst({ select: { id: true } })) {
        return 'HQ accounts already exist. Admin setup skipped.';
      }

      // A pre-existing privileged role requires manual review before assigning it.
      const role = await tx.role.create({ data: { name: 'Main Admin' } });
      await tx.capability.create({ data: { code: '*' } });
      await tx.roleCapability.create({ data: { roleId: role.id, capabilityCode: '*' } });
      const user = await tx.user.create({
        data: { name: 'Main Admin', email, passwordHash },
        select: { id: true },
      });
      await tx.userRole.create({ data: { roleId: role.id, userId: user.id } });

      const actor = { actorType: 'system', actorId: 'db:seed', action: 'create' };
      await tx.auditLog.createMany({
        data: [
          { ...actor, entity: 'Role', entityId: role.id, after: { name: role.name } },
          { ...actor, entity: 'Capability', entityId: '*' },
          { ...actor, entity: 'RoleCapability', entityId: role.id, after: { capabilityCode: '*' } },
          { ...actor, entity: 'User', entityId: user.id, after: { email } },
          { ...actor, entity: 'UserRole', entityId: user.id, after: { roleId: role.id } },
        ],
      });
      return 'Main Admin created. Clear ADMIN_EMAIL and ADMIN_PASSWORD from your environment.';
    });
    console.info(result);
  } finally {
    await db.$disconnect();
  }
}

seed().catch(() => {
  console.error('Admin setup failed. Check the email, password, database connection, migrations and existing roles.');
  process.exitCode = 1;
});
