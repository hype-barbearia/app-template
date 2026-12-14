CREATE TYPE "public"."member_role" AS ENUM('owner', 'admin', 'member');--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid,
	"actor_id" uuid NOT NULL,
	"action" text NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "audit_logs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "memberships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "member_role" DEFAULT 'member' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "memberships" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "organizations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "organizations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organizations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_logs_org_created_idx" ON "audit_logs" USING btree ("organization_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "memberships_org_user_key" ON "memberships" USING btree ("organization_id","user_id");--> statement-breakpoint
CREATE INDEX "memberships_user_id_idx" ON "memberships" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "organizations_slug_key" ON "organizations" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "organizations_created_by_idx" ON "organizations" USING btree ("created_by");--> statement-breakpoint
CREATE POLICY "audit_logs_select_admins" ON "audit_logs" AS PERMISSIVE FOR SELECT TO "authenticated" USING (private.has_org_role("audit_logs"."organization_id", array['owner','admin']::text[]));--> statement-breakpoint
CREATE POLICY "audit_logs_insert_self" ON "audit_logs" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ("audit_logs"."actor_id" = (select auth.uid()) and ("audit_logs"."organization_id" is null or private.is_org_member("audit_logs"."organization_id")));--> statement-breakpoint
CREATE POLICY "memberships_select_same_org" ON "memberships" AS PERMISSIVE FOR SELECT TO "authenticated" USING (private.is_org_member("memberships"."organization_id"));--> statement-breakpoint
CREATE POLICY "memberships_insert" ON "memberships" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (private.has_org_role("memberships"."organization_id", array['owner','admin']::text[])
        or ("memberships"."user_id" = (select auth.uid()) and "memberships"."role" = 'owner' and private.can_bootstrap_org("memberships"."organization_id")));--> statement-breakpoint
CREATE POLICY "memberships_update_admins" ON "memberships" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (private.has_org_role("memberships"."organization_id", array['owner','admin']::text[])) WITH CHECK (private.has_org_role("memberships"."organization_id", array['owner','admin']::text[]));--> statement-breakpoint
CREATE POLICY "memberships_delete_admins" ON "memberships" AS PERMISSIVE FOR DELETE TO "authenticated" USING (private.has_org_role("memberships"."organization_id", array['owner','admin']::text[]));--> statement-breakpoint
CREATE POLICY "organizations_select_members" ON "organizations" AS PERMISSIVE FOR SELECT TO "authenticated" USING (private.is_org_member("organizations"."id"));--> statement-breakpoint
CREATE POLICY "organizations_insert_self" ON "organizations" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ("organizations"."created_by" = (select auth.uid()));--> statement-breakpoint
CREATE POLICY "organizations_update_admins" ON "organizations" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (private.has_org_role("organizations"."id", array['owner','admin']::text[])) WITH CHECK (private.has_org_role("organizations"."id", array['owner','admin']::text[]));--> statement-breakpoint
CREATE POLICY "organizations_delete_owner" ON "organizations" AS PERMISSIVE FOR DELETE TO "authenticated" USING (private.has_org_role("organizations"."id", array['owner']::text[]));