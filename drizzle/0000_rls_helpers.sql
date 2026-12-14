-- Funções auxiliares de autorização usadas pelas políticas RLS.
-- Ficam no schema "private" (não exposto pela API do Supabase) e são SECURITY DEFINER
-- para consultar memberships sem disparar o RLS da própria tabela (evita recursão).
-- São plpgsql para poderem ser criadas antes das tabelas (corpo validado só na execução).

CREATE SCHEMA IF NOT EXISTS private;
--> statement-breakpoint
REVOKE ALL ON SCHEMA private FROM PUBLIC;
--> statement-breakpoint
GRANT USAGE ON SCHEMA private TO authenticated, service_role;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION private.is_org_member(org_id uuid)
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.memberships m
    WHERE m.organization_id = org_id AND m.user_id = (SELECT auth.uid())
  );
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION private.has_org_role(org_id uuid, roles text[])
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.memberships m
    WHERE m.organization_id = org_id
      AND m.user_id = (SELECT auth.uid())
      AND m.role::text = ANY (roles)
  );
END;
$$;
--> statement-breakpoint
-- Permite que o criador de uma organização recém-criada (ainda sem membros) se torne owner.
CREATE OR REPLACE FUNCTION private.can_bootstrap_org(org_id uuid)
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.organizations o
    WHERE o.id = org_id AND o.created_by = (SELECT auth.uid())
  ) AND NOT EXISTS (
    SELECT 1 FROM public.memberships m WHERE m.organization_id = org_id
  );
END;
$$;
--> statement-breakpoint
REVOKE EXECUTE ON FUNCTION private.is_org_member(uuid), private.has_org_role(uuid, text[]), private.can_bootstrap_org(uuid) FROM PUBLIC, anon;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION private.is_org_member(uuid), private.has_org_role(uuid, text[]), private.can_bootstrap_org(uuid) TO authenticated, service_role;
