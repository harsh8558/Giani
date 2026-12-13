import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allows } from '../src/common/access.guard';
import { canDelegate, UsersService } from '../src/modules/users/users.service';
import type { Database } from '../src/modules/auth/auth.service';
import type { Principal } from '../src/modules/auth/auth.service';

test('HQ permissions require a matching grant or wildcard', () => {
  const actor: Principal = {
    panel: 'admin',
    name: 'HQ',
    email: 'hq@example.org',
    roles: [],
    id: 'hq',
    outletIds: [],
    capabilities: ['outlet.view'],
  };
  assert.ok(allows(actor, 'outlet.view'));
  assert.ok(!allows(actor, 'role.manage'));
  assert.ok(canDelegate(actor, ['outlet.view']));
  assert.ok(!canDelegate(actor, ['*']));
  assert.ok(!canDelegate(actor, ['role.manage']));
  assert.ok(allows({ ...actor, capabilities: ['*'] }, 'role.manage'));
});

test('franchise permissions require the linked outlet', () => {
  const actor: Principal = {
    panel: 'franchise',
    name: 'Owner',
    id: 'owner',
    outletIds: ['a'],
    capabilities: [],
  };
  assert.ok(allows(actor, 'outlet.view', 'a'));
  assert.ok(!allows(actor, 'outlet.view', 'b'));
  assert.ok(!allows(actor, 'outlet.view'));
  assert.ok(!allows(actor, 'user.manage', 'a'));
  assert.ok(!canDelegate(actor, []));
});

test('record history requires both audit and entity permissions before querying', async () => {
  const service = new UsersService({} as Database);
  for (const entity of ['User', 'Role'] as const) {
    for (const capabilities of [
      ['audit.view'],
      ['user.manage', 'role.manage'],
    ]) {
      const actor: Principal = {
        panel: 'admin',
        id: 'hq',
        name: 'HQ',
        email: 'hq@example.org',
        roles: [],
        outletIds: [],
        capabilities,
      };
      await assert.rejects(service.history(actor, entity, 'record'), {
        status: 403,
      });
    }
  }
});
