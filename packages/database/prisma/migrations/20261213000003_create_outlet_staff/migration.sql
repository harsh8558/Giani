BEGIN;

CREATE TYPE "StaffRole" AS ENUM ('OWNER', 'MANAGER', 'CASHIER');

CREATE TABLE "staff_members" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "outlet_id" UUID NOT NULL,
    "owner_id" UUID,
    "name" TEXT NOT NULL,
    "role" "StaffRole" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "pin_hash" TEXT NOT NULL,
    "pin_lookup" TEXT NOT NULL,
    "overrides" JSONB,

    CONSTRAINT "staff_members_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "staff_members_outlet_id_id_key" ON "staff_members"("outlet_id", "id");

CREATE UNIQUE INDEX "staff_members_outlet_id_pin_lookup_key" ON "staff_members"("outlet_id", "pin_lookup");

CREATE UNIQUE INDEX "staff_members_outlet_id_owner_id_key" ON "staff_members"("outlet_id", "owner_id");

ALTER TABLE "staff_members" ADD CONSTRAINT "staff_members_outlet_id_fkey" FOREIGN KEY ("outlet_id") REFERENCES "outlets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "staff_members" ADD CONSTRAINT "staff_members_outlet_id_owner_id_fkey" FOREIGN KEY ("outlet_id", "owner_id") REFERENCES "owner_outlets"("outlet_id", "owner_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE staff_members ADD CONSTRAINT staff_owner_identity CHECK ((role = 'OWNER') = (owner_id IS NOT NULL));

COMMIT;
