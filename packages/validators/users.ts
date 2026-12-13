import { z } from 'zod';
export const permissions = [
  'outlet.view',
  'outlet.create',
  'outlet.edit',
  'outlet.disable',
  'owner.manage',
  'device.view',
  'device.revoke',
  'product.view',
  'product.edit',
  'pricing.view',
  'pricing.edit',
  'tax.edit',
  'inventory.view',
  'lot.view',
  'lot.hold',
  'lot.release',
  'transfer.create',
  'transfer.receive',
  'count.view',
  'count.approve',
  'waste.create',
  'waste.approve',
  'order.view',
  'order.approve',
  'payment.verify',
  'order.pack',
  'order.dispatch',
  'grn.review',
  'invoice.view',
  'creditnote.view',
  'creditnote.approve',
  'creditlimit.edit',
  'reconciliation.view',
  'user.manage',
  'role.manage',
  'settings.edit',
  'audit.view',
  'report.view',
] as const;
export const userSchema = z
  .strictObject({
    id: z.uuid().optional(),
    name: z.string().trim().min(1),
    email: z.string().trim().toLowerCase().pipe(z.email()),
    phone: z.string().trim(),
    roleIds: z.array(z.uuid()).min(1),
    enabled: z.boolean(),
    password: z.string().optional(),
  })
  .refine((data) => data.id || data.password?.trim(), {
    path: ['password'],
    message: 'Enter a password.',
  });
export const roleSchema = z.strictObject({
  description: z.string().trim().optional(),
  id: z.uuid().optional(),
  name: z
    .string()
    .trim()
    .min(1)
    .refine((n) => n.toLowerCase() !== 'main admin', 'Reserved role name'),
  codes: z.array(z.enum(permissions)),
});
export const pageSizes = ['10', '15', '25', '50'] as const;
export const querySchema = z.object({
  perPage: z.enum(pageSizes).default('10'),
  phone: z.enum(['all', 'present', 'missing']).default('all'),
  search: z.string().default(''),
  status: z.enum(['active', 'inactive']).default('active'),
  role: z.union([z.uuid(), z.literal('')]).default(''),
  sort: z.enum(['name', 'email', 'phone']).default('name'),
  direction: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  export: z.literal('csv').optional(),
});
export type UserInput = z.infer<typeof userSchema>;
export type RoleInput = z.infer<typeof roleSchema>;
export type Query = z.infer<typeof querySchema>;
export type Role = {
  id: string;
  name: string;
  codes: string[];
  description?: string | null;
};
export const roleQuerySchema = querySchema
  .pick({
    perPage: true,
    search: true,
    page: true,
    direction: true,
    export: true,
  })
  .extend({
    sort: z
      .enum(['name', 'description', 'capabilities', 'users'])
      .default('name'),
    capability: z.union([z.literal(''), z.enum(permissions)]).default(''),
    filter: z.enum(['all', 'assigned', 'unassigned']).default('all'),
  });
export type RoleQuery = z.infer<typeof roleQuerySchema>;
export type RoleRow = Role & { users: number; capabilities: number };
export type RoleDirectory = { roles: RoleRow[]; total: number; all: number };
export type HistoryEvent = {
  id: string;
  createdAt: string;
  actorId: string;
  actor: string;
  action: 'create' | 'update';
  changes: { field: string; before?: string; after: string }[];
};
export type UserRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  enabled: boolean;
  roleIds: string[];
  lastLogin: string | null;
};
