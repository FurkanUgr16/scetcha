/*
  Warnings:

  - You are about to drop the `credit_usage` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `job` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `job_output` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `reference_image` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "credit_usage" DROP CONSTRAINT "credit_usage_jobId_fkey";

-- DropForeignKey
ALTER TABLE "credit_usage" DROP CONSTRAINT "credit_usage_userId_fkey";

-- DropForeignKey
ALTER TABLE "job" DROP CONSTRAINT "job_projectId_fkey";

-- DropForeignKey
ALTER TABLE "job_output" DROP CONSTRAINT "job_output_jobId_fkey";

-- DropForeignKey
ALTER TABLE "job_output" DROP CONSTRAINT "job_output_nodeId_fkey";

-- DropForeignKey
ALTER TABLE "reference_image" DROP CONSTRAINT "reference_image_nodeId_fkey";

-- DropTable
DROP TABLE "credit_usage";

-- DropTable
DROP TABLE "job";

-- DropTable
DROP TABLE "job_output";

-- DropTable
DROP TABLE "reference_image";

-- DropEnum
DROP TYPE "JobType";
