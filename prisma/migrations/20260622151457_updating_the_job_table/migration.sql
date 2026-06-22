/*
  Warnings:

  - A unique constraint covering the columns `[inngestEventId]` on the table `job` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `inngestEventId` to the `job` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "job" ADD COLUMN     "errorStack" TEXT,
ADD COLUMN     "inngestEventId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "job_inngestEventId_key" ON "job"("inngestEventId");
