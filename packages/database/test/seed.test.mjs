import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { PrismaClient } from '@prisma/client';
import { verify } from '@node-rs/argon2';

function seed(email, password, database = '') {
  return execFileSync(process.execPath, ['prisma/seed.ts'], {
    encoding: 'utf8',
    stdio: 'pipe',
    env: { ...process.env, DATABASE_URL: database, ADMIN_EMAIL: email, ADMIN_PASSWORD: password },
  });
}

test('reset blocks remote targets without connecting', () => {
  for (const target of ['remote.invalid/dev', 'localhost/dev?host=remote.invalid']) {
    assert.throws(() => execFileSync(process.execPath, ['prisma/reset.ts', '--help'], {
      env: { ...process.env, DATABASE_URL: 'postgresql://' + target },
      stdio: 'pipe',
    }), /Reset blocked/);
  }
});

test('missing configuration skips seeding and incomplete settings fail', () => {
  assert.match(seed('', ''), /skipped/);
  assert.throws(() => seed('admin@example.org', ''), { status: 1 });
  assert.throws(() => seed('invalid', randomUUID()), { status: 1 });
});

test('bootstrap creates one audited Main Admin and preserves it on retry', {
  skip: !process.env.SEED_TEST_DATABASE_URL,
}, async () => {
  const url = new URL(process.env.SEED_TEST_DATABASE_URL);
  const schema = 'seed_test_' + randomUUID().replaceAll('-', '');
  url.searchParams.set('schema', schema);
  const db = new PrismaClient({ datasourceUrl: url.href });
  try {
    execFileSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], {
      env: { ...process.env, DATABASE_URL: url.href },
    });
    const password = randomUUID();
    seed('Admin@example.org', password, url.href);
    seed('admin@example.org', randomUUID(), url.href);
    seed('other@example.org', randomUUID(), url.href);
    assert.equal(await db.user.count(), 1);
    const user = await db.user.findUniqueOrThrow({
      where: { email: 'admin@example.org' },
      include: { roles: { include: { role: { include: { capabilities: true } } } } },
    });
    assert.ok(await verify(user.passwordHash, password));
    assert.equal(user.phone, null);
    assert.equal(user.roles[0].role.name, 'Main Admin');
    assert.equal(user.roles[0].role.capabilities[0].capabilityCode, '*');
    const events = await db.auditLog.findMany();
    assert.equal(events.length, 5);
    assert.ok(!JSON.stringify(events).includes(user.passwordHash));
  } finally {
    // Only the random schema created for this test is disposable.
    await db.$executeRawUnsafe('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE');
    await db.$disconnect();
  }
});
