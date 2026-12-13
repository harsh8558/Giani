BEGIN;

CREATE TABLE "outlet_groups" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,

    CONSTRAINT "outlet_groups_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "outlets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "group_id" UUID,

    CONSTRAINT "outlets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "owner_outlets" (
    "outlet_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,

    CONSTRAINT "owner_outlets_pkey" PRIMARY KEY ("outlet_id","owner_id")
);

CREATE INDEX "owner_outlets_owner_id_idx" ON "owner_outlets"("owner_id");

ALTER TABLE "outlets" ADD CONSTRAINT "outlets_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "outlet_groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "owner_outlets" ADD CONSTRAINT "owner_outlets_outlet_id_fkey" FOREIGN KEY ("outlet_id") REFERENCES "outlets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "owner_outlets" ADD CONSTRAINT "owner_outlets_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "owners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
