import 'reflect-metadata';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { hash } from '@node-rs/argon2';
import { AppModule } from '../src/app.module';
import { Database } from '../src/modules/auth/auth.service';

test(
  'portal login, outlet isolation, rotation, revocation and disabled accounts',
  {
    skip: !process.env.AUTH_TEST_DATABASE_URL,
  },
  async () => {
    const url = new URL(process.env.AUTH_TEST_DATABASE_URL!);
    const schema = 'auth_test_' + randomUUID().replaceAll('-', '');
    url.searchParams.set('schema', schema);
    process.env.DATABASE_URL = url.href;
    process.env.AUTH_SIGNING_KEY = randomUUID();
    execFileSync(
      process.execPath,
      ['node_modules/prisma/build/index.js', 'migrate', 'deploy'],
      { cwd: resolve('../../packages/database') },
    );
    const app = await NestFactory.create(AppModule, {
      logger: false,
      abortOnError: false,
    });
    const db = app.get(Database);
    try {
      app.setGlobalPrefix('api');
      await app.listen(0, '127.0.0.1');
      const base = (await app.getUrl()) + '/api/auth/';
      const password = randomUUID();
      const email = 'test@example.org';
      const account = {
        name: 'Account',
        email,
        passwordHash: await hash(password),
      };
      const owner = await db.owner.create({ data: account });
      const user = await db.user.create({ data: account });
      const a = await db.outlet.create({
        data: { name: 'A', owners: { create: { ownerId: owner.id } } },
      });
      const b = await db.outlet.create({ data: { name: 'B' } });
      const post = (path: string, cookie = '', body?: object) =>
        fetch(base + path, {
          method: 'POST',
          headers: {
            cookie,
            'content-type': 'application/json',
            'x-gianis-request': '1',
          },
          body: JSON.stringify(body ?? {}),
        });
      const get = (path: string, cookie: string) =>
        fetch(base + path, { headers: { cookie } });
      const cookies = (r: Response) =>
        r.headers
          .getSetCookie()
          .map((value) => value.split(';')[0])
          .join('; ');
      const login = async (panel: string) => {
        const r = await post('login', '', { panel, email, password });
        assert.equal(r.status, 204);
        assert.ok(
          r.headers.getSetCookie().every((value) => value.includes('HttpOnly')),
        );
        return cookies(r);
      };
      assert.equal((await post('login', '', {})).status, 400);
      assert.equal(
        (
          await post('login', '', {
            panel: 'admin',
            email,
            password: randomUUID(),
          })
        ).status,
        401,
      );
      assert.equal((await get('me', '')).status, 401);
      const hq = await login('admin');
      assert.equal((await get('../users', hq)).status, 403);
      assert.equal((await get('outlets/' + a.id, hq)).status, 403);
      await db.userRole.create({
        data: {
          user: { connect: { id: user.id } },
          role: {
            create: {
              name: 'Main Admin',
              capabilities: {
                create: { capability: { create: { code: '*' } } },
              },
            },
          },
        },
      });
      assert.equal((await get('outlets/' + a.id, hq)).status, 200);
      const profile = await (await get('me', hq)).json();
      assert.equal(profile.email, email);
      assert.deepEqual(profile.roles, ['Main Admin']);
      assert.ok(!('passwordHash' in profile));
      const ownerCookie = await login('franchise');
      assert.equal((await get('../users', ownerCookie)).status, 403);
      assert.equal((await get('../users/roles', ownerCookie)).status, 403);
      const newRole = await post('../users/roles', hq, {
        name: 'Reviewer',
        description: 'Reviews outlets',
        codes: ['outlet.view'],
      });
      assert.equal(newRole.status, 201);
      const roleId = (await newRole.json()).id;
      const details = {
        email: 'reviewer@example.org',
        name: 'Reviewer',
        phone: '123',
        password: randomUUID(),
        roleIds: [roleId],
        enabled: true,
      };
      const created = await post('../users', hq, details);
      assert.equal(created.status, 201);
      const id = (await created.json()).id;
      const directory = await (
        await get(
          '../users/roles/list?filter=assigned&search=reviews&sort=users',
          hq,
        )
      ).json();
      assert.equal(directory.total, 1);
      assert.equal(directory.roles[0].users, 1);
      assert.equal(directory.roles[0].capabilities, 1);
      assert.equal(
        (
          await post('../users/roles', hq, {
            id: roleId,
            name: 'Reviewer',
            description: 'Updated',
            codes: ['order.view'],
          })
        ).status,
        201,
      );
      const history = '../users/roles/history?id=' + roleId;
      assert.equal((await get(history, ownerCookie)).status, 403);
      const changes = await (await get(history, hq)).json();
      assert.equal(changes.length, 2);
      assert.deepEqual(changes[0].changes, [
        { field: 'Description', before: 'Reviews outlets', after: 'Updated' },
        { field: 'Capabilities', before: 'outlet.view', after: 'order.view' },
      ]);
      const filtered = await (
        await get(
          '../users/roles/list?filter=assigned&capability=order.view&search=reviewer',
          hq,
        )
      ).json();
      assert.equal(filtered.total, 1);
      assert.equal(
        (await (await get('../users?phone=missing&role=' + roleId, hq)).json())
          .total,
        0,
      );
      assert.equal((await get('../users?perPage=5000', hq)).status, 400);
      assert.equal((await post('../users', hq, details)).status, 409);
      const list = await (await get('../users?search=reviewer', hq)).json();
      assert.equal(list.total, 1);
      assert.equal(list.users[0].id, id);
      assert.ok(!('passwordHash' in list.users[0]));
      const edit = await post('../users', hq, {
        ...details,
        id,
        password: '',
        enabled: false,
      });
      assert.equal(edit.status, 201);
      const userHistory = '../users/history?id=' + id;
      assert.equal((await get(userHistory, ownerCookie)).status, 403);
      const records = await (await get(userHistory, hq)).json();
      assert.equal(records.length, 2);
      assert.equal(records[0].actor, profile.name);
      assert.deepEqual(records[0].changes, [
        { field: 'Status', before: 'Active', after: 'Inactive' },
      ]);
      assert.ok(
        records[1].changes.some(
          (c: { field: string; after: string }) =>
            c.field === 'Roles' && c.after === 'Reviewer',
        ),
      );
      assert.ok(!JSON.stringify(records).includes('password'));
      assert.equal(
        (await (await get('../users?status=inactive', hq)).json()).total,
        1,
      );
      assert.equal(
        await db.auditLog.count({ where: { entity: 'User', entityId: id } }),
        2,
      );
      assert.equal((await get('outlets/' + a.id, ownerCookie)).status, 200);
      assert.equal((await get('outlets/' + b.id, ownerCookie)).status, 403);
      const responses = await Promise.all([
        post('refresh', ownerCookie),
        post('refresh', ownerCookie),
      ]);
      assert.deepEqual(responses.map((r) => r.status).sort(), [204, 401]);
      const next = cookies(responses.find((r) => r.status === 204)!);
      assert.equal((await get('me', ownerCookie)).status, 401);
      assert.equal((await get('me', next)).status, 200);
      assert.equal((await post('logout', next)).status, 204);
      assert.equal((await get('me', next)).status, 401);
      assert.equal((await post('refresh', next)).status, 401);
      await db.user.update({
        where: { id: user.id },
        data: { enabled: false },
      });
      assert.equal((await get('me', hq)).status, 401);
      assert.equal((await post('refresh', hq)).status, 401);
      assert.equal(await db.auditLog.count({ where: { action: 'logout' } }), 1);
    } finally {
      await db.$executeRawUnsafe(
        'DROP SCHEMA IF EXISTS "' + schema + '" CASCADE',
      );
      await app.close();
    }
  },
);
