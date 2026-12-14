"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { canAdminCompany } from "@/lib/auth/rbac";
import { requireStaffSession } from "@/lib/auth/session";
import {
  appendAuditLog,
  parseCompanySettings,
} from "@/lib/company/settings";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { AppRole, Json } from "@/types/database";

export type MembershipActionState = {
  error?: string;
  success?: string;
};

const roleSchema = z.enum(["admin", "regulator", "driver"]);

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requireAdminSession() {
  const session = await requireStaffSession();
  if (!canAdminCompany(session.activeRole) || !session.activeCompanyId) {
    throw new Error("Réservé aux administrateurs de la société.");
  }
  return session;
}

async function appendMembershipAudit(
  companyId: string,
  userId: string,
  summary: string,
) {
  const supabase = await createClient();
  const { data: company } = await supabase
    .from("companies")
    .select("settings")
    .eq("id", companyId)
    .single();
  if (!company) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", userId)
    .maybeSingle();

  const settings = appendAuditLog(parseCompanySettings(company.settings), {
    actor_id: userId,
    actor_label:
      profile?.full_name?.trim() || profile?.email?.trim() || null,
    action: "utilisateurs.update",
    summary,
  });

  await supabase
    .from("companies")
    .update({ settings: settings as Json })
    .eq("id", companyId);
}

export async function updateMembershipAction(
  _prev: MembershipActionState,
  formData: FormData,
): Promise<MembershipActionState> {
  try {
    const session = await requireAdminSession();
    const membershipId = formString(formData, "membership_id");
    const roleRaw = formString(formData, "role");
    const isActive = formString(formData, "is_active") === "true";

    if (!membershipId) return { error: "Membre manquant." };

    const roleParsed = roleSchema.safeParse(roleRaw);
    if (!roleParsed.success) {
      return { error: "Rôle invalide (admin, régulateur ou chauffeur)." };
    }

    const supabase = await createClient();
    const { data: membership, error: loadError } = await supabase
      .from("company_memberships")
      .select("id, user_id, role, is_active, company_id")
      .eq("id", membershipId)
      .eq("company_id", session.activeCompanyId!)
      .single();

    if (loadError || !membership) {
      return { error: "Membre introuvable." };
    }

    if (membership.role === "owner") {
      return { error: "Le compte propriétaire ne peut pas être modifié ici." };
    }

    if (membership.user_id === session.userId && !isActive) {
      return { error: "Vous ne pouvez pas désactiver votre propre accès." };
    }

    const { error } = await supabase
      .from("company_memberships")
      .update({
        role: roleParsed.data as AppRole,
        is_active: isActive,
      })
      .eq("id", membershipId)
      .eq("company_id", session.activeCompanyId!);

    if (error) return { error: error.message };

    await appendMembershipAudit(
      session.activeCompanyId!,
      session.userId,
      `Membre ${membership.user_id.slice(0, 8)}… → ${roleParsed.data}, ${isActive ? "actif" : "inactif"}`,
    );

    revalidatePath("/pro/settings");
    revalidatePath("/pro/settings/utilisateurs");
    return { success: "Accès utilisateur mis à jour." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function addExistingMemberAction(
  _prev: MembershipActionState,
  formData: FormData,
): Promise<MembershipActionState> {
  try {
    const session = await requireAdminSession();
    const email = formString(formData, "email").toLowerCase();
    const roleParsed = roleSchema.safeParse(
      formString(formData, "role") || "regulator",
    );

    if (!z.string().email().safeParse(email).success) {
      return { error: "Email invalide." };
    }
    if (!roleParsed.success) return { error: "Rôle invalide." };

    // Lookup cross-tenant by email needs service role (RLS only sees same-company profiles).
    const admin = createAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id, email")
      .ilike("email", email)
      .maybeSingle();

    if (!profile) {
      return {
        error:
          "Aucun compte Bibulance avec cet email. Créez une invitation, ou demandez à la personne de s’inscrire d’abord.",
      };
    }

    const supabase = await createClient();
    const { error } = await supabase.from("company_memberships").upsert(
      {
        user_id: profile.id,
        company_id: session.activeCompanyId!,
        role: roleParsed.data as AppRole,
        is_active: true,
      },
      { onConflict: "user_id,company_id" },
    );

    if (error) return { error: error.message };

    await appendMembershipAudit(
      session.activeCompanyId!,
      session.userId,
      `Ajout / réactivation de ${email} (${roleParsed.data})`,
    );

    revalidatePath("/pro/settings");
    revalidatePath("/pro/settings/utilisateurs");
    return { success: `${email} a été ajouté à la société.` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
