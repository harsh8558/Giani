import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/.next/**', '**/.turbo/**', 'reference/**'] },
  ...tseslint.configs.recommended,
);
