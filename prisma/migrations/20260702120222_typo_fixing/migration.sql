/*
  Warnings:

  - The values [GOOGLE_IAMGE_OUTPUT] on the enum `NodeType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "NodeType_new" AS ENUM ('TEXT_INPUT', 'REFERENCE_IMAGES', 'GOOGLE_IMAGE_OUTPUT', 'VIDEO_OUTPUT');
ALTER TABLE "node" ALTER COLUMN "type" TYPE "NodeType_new" USING ("type"::text::"NodeType_new");
ALTER TYPE "NodeType" RENAME TO "NodeType_old";
ALTER TYPE "NodeType_new" RENAME TO "NodeType";
DROP TYPE "public"."NodeType_old";
COMMIT;
