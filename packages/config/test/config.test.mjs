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
