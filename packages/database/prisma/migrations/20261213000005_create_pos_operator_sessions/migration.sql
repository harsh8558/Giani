BEGIN;

CREATE TABLE "pos_operator_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "outlet_id" UUID NOT NULL,
    "staff_id" UUID NOT NULL,
    "device_id" UUID NOT NULL,
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMPTZ(3),

    CONSTRAINT "pos_operator_sessions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "pos_operator_sessions_outlet_id_started_at_idx" ON "pos_operator_sessions"("outlet_id", "started_at");

ALTER TABLE "pos_operator_sessions" ADD CONSTRAINT "pos_operator_sessions_outlet_id_staff_id_fkey" FOREIGN KEY ("outlet_id", "staff_id") REFERENCES "staff_members"("outlet_id", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

ALTER TABLE "pos_operator_sessions" ADD CONSTRAINT "pos_operator_sessions_outlet_id_device_id_fkey" FOREIGN KEY ("outlet_id", "device_id") REFERENCES "devices"("outlet_id", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

CREATE UNIQUE INDEX pos_one_active_operator_per_outlet ON pos_operator_sessions (outlet_id) WHERE ended_at IS NULL;

COMMIT;
