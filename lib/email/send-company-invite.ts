import { getAuthAppOrigin } from "@/lib/auth/app-origin";

import {
  getEmailFrom,
  getResendClient,
  isEmailConfigured,
} from "./resend";
import {
  buildCompanyInviteEmail,
  type InviteRoleLabel,
} from "./templates/company-invite";

export type SendCompanyInviteResult =
  | { ok: true }
  | { ok: false; error: string; skipped?: "not_configured" };

export function inviteRoleLabel(
  role: "admin" | "regulator" | "driver",
): InviteRoleLabel {
  if (role === "admin") return "Administrateur";
  if (role === "driver") return "Chauffeur";
  return "Régulateur";
}

/**
 * Envoie l’email d’invitation collaborateur (Resend + branding Bibulance).
 */
export async function sendCompanyInviteEmail(input: {
  email: string;
  token: string;
  companyName: string;
  role: "admin" | "regulator" | "driver";
  inviterName?: string | null;
}): Promise<SendCompanyInviteResult> {
  const email = input.email.trim().toLowerCase();
  if (!email) return { ok: false, error: "Email manquant" };

  if (!isEmailConfigured()) {
    console.warn("[email] RESEND_API_KEY missing — company invite skipped");
    return {
      ok: false,
      error: "Envoi d’email non configuré (RESEND_API_KEY).",
      skipped: "not_configured",
    };
  }

  const resend = getResendClient();
  if (!resend) {
    return {
      ok: false,
      error: "Envoi d’email non configuré (RESEND_API_KEY).",
      skipped: "not_configured",
    };
  }

  try {
    const appOrigin = getAuthAppOrigin();
    const inviteUrl = `${appOrigin}/pro/invite?token=${encodeURIComponent(input.token)}`;
    const content = buildCompanyInviteEmail({
      appOrigin,
      inviteUrl,
      companyName: input.companyName,
      roleLabel: inviteRoleLabel(input.role),
      inviteeEmail: email,
      inviterName: input.inviterName,
    });

    const { error: sendError } = await resend.emails.send({
      from: getEmailFrom(),
      to: email,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    if (sendError) {
      console.error("[email] company invite send failed", sendError);
      return { ok: false, error: sendError.message };
    }

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur email";
    console.error("[email] company invite unexpected", message);
    return { ok: false, error: message };
  }
}
