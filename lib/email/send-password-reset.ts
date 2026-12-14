import { passwordResetRedirectTo } from "@/lib/auth/app-origin";
import { createAdminClient } from "@/lib/supabase/admin";

import {
  getAppOrigin,
  getEmailFrom,
  getResendClient,
  isEmailConfigured,
} from "./resend";
import { buildPasswordResetEmail } from "./templates/password-reset";

export type SendPasswordResetResult =
  | { ok: true; skipped?: "not_configured" | "no_user" }
  | { ok: false; error: string };

/**
 * Génère un lien de recovery Supabase et envoie un email Bibulance (Resend).
 * Ne révèle pas si l’adresse existe : caller doit toujours afficher un succès générique.
 */
export async function sendBrandedPasswordResetEmail(
  email: string,
): Promise<SendPasswordResetResult> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return { ok: true, skipped: "no_user" };

  if (!isEmailConfigured()) {
    console.warn(
      "[email] RESEND_API_KEY missing — fallback to Supabase reset mail",
    );
    return { ok: true, skipped: "not_configured" };
  }

  const resend = getResendClient();
  if (!resend) return { ok: true, skipped: "not_configured" };

  try {
    const admin = createAdminClient();
    const redirectTo = passwordResetRedirectTo();

    const { data, error } = await admin.auth.admin.generateLink({
      type: "recovery",
      email: normalized,
      options: { redirectTo },
    });

    if (error) {
      // Compte inconnu / rate limit — on ne le remonte pas à l’UI
      console.warn("[email] generateLink recovery:", error.message);
      return { ok: true, skipped: "no_user" };
    }

    const actionLink =
      data.properties?.action_link ??
      (data as { action_link?: string }).action_link;

    if (!actionLink) {
      console.warn("[email] generateLink: missing action_link");
      return { ok: false, error: "Lien de réinitialisation indisponible" };
    }

    const content = buildPasswordResetEmail({
      appOrigin: getAppOrigin(),
      resetUrl: actionLink,
      email: normalized,
    });

    const { error: sendError } = await resend.emails.send({
      from: getEmailFrom(),
      to: normalized,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    if (sendError) {
      console.error("[email] password reset send failed", sendError);
      return { ok: false, error: sendError.message };
    }

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur email";
    console.error("[email] password reset unexpected", message);
    return { ok: false, error: message };
  }
}
