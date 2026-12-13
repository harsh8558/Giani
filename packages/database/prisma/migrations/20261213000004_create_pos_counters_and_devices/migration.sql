BEGIN;

CREATE TABLE "counters" (
    "outlet_id" UUID NOT NULL,

    CONSTRAINT "counters_pkey" PRIMARY KEY ("outlet_id")
);

CREATE TABLE "devices" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "outlet_id" UUID NOT NULL,
    "bound_by" UUID NOT NULL,
    "credential_hash" TEXT NOT NULL,
    "bound_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked_at" TIMESTAMPTZ(3),

    CONSTRAINT "devices_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "devices_outlet_id_id_key" ON "devices"("outlet_id", "id");

ALTER TABLE "counters" ADD CONSTRAINT "counters_outlet_id_fkey" FOREIGN KEY ("outlet_id") REFERENCES "outlets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "devices" ADD CONSTRAINT "devices_outlet_id_fkey" FOREIGN KEY ("outlet_id") REFERENCES "counters"("outlet_id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "devices" ADD CONSTRAINT "devices_outlet_id_bound_by_fkey" FOREIGN KEY ("outlet_id", "bound_by") REFERENCES "owner_outlets"("outlet_id", "owner_id") ON DELETE RESTRICT ON UPDATE RESTRICT;

CREATE UNIQUE INDEX devices_one_active_per_outlet ON devices (outlet_id) WHERE revoked_at IS NULL;

COMMIT;
