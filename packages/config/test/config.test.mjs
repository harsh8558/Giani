import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ESLint } from 'eslint';
import prettier from 'prettier';

test('the shared linter rejects explicit any in TypeScript', async () => {
  const [result] = await new ESLint().lintText('export type Value = any;', {
    filePath: 'example.ts',
  });
  assert.ok(result.messages.some((message) => message.ruleId === '@typescript-eslint/no-explicit-any'));
});

test('workspace files inherit the shared formatter settings', async () => {
  const config = await prettier.resolveConfig('example.ts');
  assert.equal(config?.singleQuote, true);
});

test('development and Docker infrastructure have independent entry points', async () => {
  const { readFile } = await import('node:fs/promises');
  const manifest = new URL('../../../package.json', import.meta.url);
  const { scripts } = JSON.parse(await readFile(manifest, 'utf8'));
  assert.doesNotMatch(scripts.dev, /docker|infra:up/);
  assert.match(scripts['infra:up'], /docker compose .* up -d --wait/);
});

test('POS wireframe uses valid UTF-8 rupee signs and separators', async () => {
  const { readFile } = await import('node:fs/promises');
  const path = new URL('../../../reference/wireframe/pos.html', import.meta.url);
  const html = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(path));
  assert.match(html, /₹500 in coins/);
  assert.match(html, /Last Closing ·/);
  assert.doesNotMatch(html, /â‚¹|Â·|�/);
});

test('bill and KOT templates display the requested print brand', async () => {
  const { readFile } = await import('node:fs/promises');
  const path = new URL('../../../reference/wireframe/pos.html', import.meta.url);
  const html = await readFile(path, 'utf8');
  assert.match(html, /printBrand: 'gaini'/);
  assert.match(html, /class="paper kot">\s*<div class="c co">\$\{OUTLET\.printBrand\}/);
  assert.match(html, /class="co">\$\{OUTLET\.printBrand\} Foods Pvt\. Ltd\./);
});
