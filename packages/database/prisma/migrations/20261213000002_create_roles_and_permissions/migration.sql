BEGIN;

CREATE TABLE "roles" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "roles" ADD COLUMN "description" TEXT;

CREATE TABLE "capabilities" (
    "code" TEXT NOT NULL,

    CONSTRAINT "capabilities_pkey" PRIMARY KEY ("code")
);

CREATE TABLE "user_roles" (
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

CREATE TABLE "role_capabilities" (
    "role_id" UUID NOT NULL,
    "capability_code" TEXT NOT NULL,

    CONSTRAINT "role_capabilities_pkey" PRIMARY KEY ("role_id","capability_code")
);

CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "hq_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "role_capabilities" ADD CONSTRAINT "role_capabilities_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "role_capabilities" ADD CONSTRAINT "role_capabilities_capability_code_fkey" FOREIGN KEY ("capability_code") REFERENCES "capabilities"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
