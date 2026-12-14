"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getAuthAppOrigin } from "@/lib/auth/app-origin";
import { canAdminCompany } from "@/lib/auth/rbac";
import { requireStaffSession } from "@/lib/auth/session";
import { sendCompanyInviteEmail } from "@/lib/email/send-company-invite";
import { createClient } from "@/lib/supabase/server";

export type InviteActionState = {
  error?: string;
  success?: string;
  token?: string;
  inviteUrl?: string;
  emailSent?: boolean;
};

const inviteSchema = z.object({
  email: z.string().email("Email invalide"),
  role: z.enum(["admin", "regulator", "driver"]),
});

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createInviteAction(
  _prev: InviteActionState,
  formData: FormData,
): Promise<InviteActionState> {
  let session;
  try {
    session = await requireStaffSession();
  } catch {
    return { error: "Session expirée ou accès refusé." };
  }

  if (!canAdminCompany(session.activeRole)) {
    return { error: "Seuls owner/admin peuvent inviter." };
  }

  if (!session.activeCompanyId) {
    return { error: "Aucune société active." };
  }

  const parsed = inviteSchema.safeParse({
    email: formString(formData, "email").toLowerCase(),
    role: formString(formData, "role") || "regulator",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  const supabase = await createClient();

  const { data: company } = await supabase
    .from("companies")
    .select("name")
    .eq("id", session.activeCompanyId)
    .maybeSingle();

  const { data: inviterProfile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", session.userId)
    .maybeSingle();

  const { data, error } = await supabase
    .from("company_invites")
    .insert({
      company_id: session.activeCompanyId,
      email: parsed.data.email,
      role: parsed.data.role,
      invited_by: session.userId,
    })
    .select("token")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "Une invitation existe déjà pour cet email." };
    }
    return { error: error.message };
  }

  const inviteUrl = `${getAuthAppOrigin()}/pro/invite?token=${encodeURIComponent(data.token)}`;
  const companyName = company?.name?.trim() || "votre société";
  const inviterName =
    inviterProfile?.full_name?.trim() ||
    inviterProfile?.email?.trim() ||
    null;

  const mail = await sendCompanyInviteEmail({
    email: parsed.data.email,
    token: data.token,
    companyName,
    role: parsed.data.role,
    inviterName,
  });

  revalidatePath("/pro/settings");

  if (mail.ok) {
    return {
      success: `Invitation envoyée à ${parsed.data.email}.`,
      token: data.token,
      inviteUrl,
      emailSent: true,
    };
  }

  return {
    success:
      "Invitation créée, mais l’email n’a pas pu être envoyé. Partagez le lien ci-dessous.",
    error: mail.error,
    token: data.token,
    inviteUrl,
    emailSent: false,
  };
}
