UPDATE "users"
SET "neighborhood" = 'Derby Clube'
WHERE "neighborhood" = 'Vida Nova IV';

ALTER TABLE "users"
ALTER COLUMN "neighborhood" SET DEFAULT 'Derby Clube';