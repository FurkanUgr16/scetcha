/*
  Warnings:

  - The values [VIDEO_OUTPUT] on the enum `NodeType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "NodeType_new" AS ENUM ('TEXT_INPUT', 'REFERENCE_IMAGES', 'GOOGLE_IMAGE_OUTPUT', 'OPENAI_IMAGE_OUTPUT', 'KLING_IMAGE_OUTPUT', 'XAI_IMAGE_OUTPUT', 'GOOGLE_VIDEO_OUTPUT');
ALTER TABLE "node" ALTER COLUMN "type" TYPE "NodeType_new" USING ("type"::text::"NodeType_new");
ALTER TYPE "NodeType" RENAME TO "NodeType_old";
ALTER TYPE "NodeType_new" RENAME TO "NodeType";
DROP TYPE "public"."NodeType_old";
COMMIT;
