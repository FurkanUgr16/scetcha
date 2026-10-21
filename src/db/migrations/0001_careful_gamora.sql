ALTER TABLE "projects" ADD COLUMN "name" text DEFAULT 'New Project' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" DROP COLUMN "projects";