import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentAccount, login } from '../auth.ts';

test('expired session refreshes once before reading the profile', async (t) => {
  const account = { panel: 'admin', name: 'Example' };
  const responses = [
    new Response(null, { status: 401 }),
    new Response(null, { status: 204 }),
    Response.json(account),
  ];
  const request = t.mock.method(globalThis, 'fetch', async () =>
    responses.shift(),
  );
  assert.deepEqual(await currentAccount(), account);
  assert.deepEqual(
    request.mock.calls.map((call) => call.arguments[0]),
    ['/api/auth/me', '/api/auth/refresh', '/api/auth/me'],
  );
});
test('invalid credentials show a generic login message', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response(null, { status: 401 }),
  );
  assert.equal(await login({ panel: 'franchise' }), 'Check your email and password.');
});
