import { z } from 'zod';

export const loginSchema = z.strictObject({
  panel: z.enum(['admin', 'franchise']),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1),
});

export type Login = z.infer<typeof loginSchema>;
