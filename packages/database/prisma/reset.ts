import { spawnSync } from 'node:child_process';

const url = URL.parse(process.env.DATABASE_URL ?? '');
if (
  !url ||
  !['postgres:', 'postgresql:'].includes(url.protocol) ||
  !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
  url.searchParams.has('host') ||
  process.env.NODE_ENV === 'production'
) {
  console.error('Reset blocked. Use a local development PostgreSQL DATABASE_URL.');
  process.exit(1);
}

// Keep Prisma's confirmation prompt. Never forward flags that can bypass it.
const args = ['node_modules/prisma/build/index.js', 'migrate', 'reset', '--skip-seed'];
if (process.argv.includes('--help')) args.push('--help');
const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
process.exitCode = result.status ?? 1;
