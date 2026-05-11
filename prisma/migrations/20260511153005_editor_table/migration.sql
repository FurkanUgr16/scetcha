-- CreateEnum
CREATE TYPE "NodeType" AS ENUM ('TEXT_INPUT', 'REFERENCE_IMAGES', 'IMAGE_OUTPUT', 'VIDEO_OUTPUT');

-- CreateTable
CREATE TABLE "node" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "NodeType" NOT NULL,
    "position" JSONB NOT NULL,
    "data" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "node_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "edge" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "sourceNodeId" TEXT NOT NULL,
    "targetNodeId" TEXT NOT NULL,
    "sourceHandle" TEXT,
    "targetHandle" TEXT,

    CONSTRAINT "edge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "node_projectId_idx" ON "node"("projectId");

-- CreateIndex
CREATE INDEX "edge_projectId_idx" ON "edge"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "edge_sourceNodeId_targetNodeId_sourceHandle_targetHandle_key" ON "edge"("sourceNodeId", "targetNodeId", "sourceHandle", "targetHandle");

-- AddForeignKey
ALTER TABLE "node" ADD CONSTRAINT "node_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "edge" ADD CONSTRAINT "edge_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "edge" ADD CONSTRAINT "edge_sourceNodeId_fkey" FOREIGN KEY ("sourceNodeId") REFERENCES "node"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "edge" ADD CONSTRAINT "edge_targetNodeId_fkey" FOREIGN KEY ("targetNodeId") REFERENCES "node"("id") ON DELETE CASCADE ON UPDATE CASCADE;
