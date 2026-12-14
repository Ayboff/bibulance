import { redirect } from "next/navigation";

import { canAdminCompany, canRegulate } from "@/lib/auth/rbac";
import { getSessionContext } from "@/lib/auth/session";
import { parseCompanySettings } from "@/lib/company/settings";
import { createClient } from "@/lib/supabase/server";

export async function loadSettingsCompany() {
  const session = await getSessionContext();
  if (!session?.isStaff || !session.activeCompanyId) {
    redirect("/pro/onboarding");
  }

  const supabase = await createClient();
  const { data: company, error } = await supabase
    .from("companies")
    .select("id, name, slug, siret, settings, is_active, timezone, updated_at")
    .eq("id", session.activeCompanyId)
    .single();

  if (error || !company) {
    redirect("/pro/onboarding");
  }

  return {
    session,
    supabase,
    company,
    settings: parseCompanySettings(company.settings),
    isAdmin: canAdminCompany(session.activeRole),
    canEdit: canRegulate(session.activeRole),
  };
}
