"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { passwordResetRedirectTo } from "@/lib/auth/app-origin";
import { safeNextPath } from "@/lib/auth/safe-next";
import { sendBrandedPasswordResetEmail } from "@/lib/email/send-password-reset";
import { sendWelcomeEmailForUser } from "@/lib/email/send-welcome";
import { createClient } from "@/lib/supabase/server";

const credentialsSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum"),
});

const registerSchema = credentialsSchema.extend({
  full_name: z.string().min(2, "Nom trop court"),
  intent: z.enum(["patient", "company"]).default("patient"),
});

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export type AuthActionState = {
  error?: string;
  success?: string;
};

export async function signInWithPassword(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = credentialsSchema.safeParse({
    email: formString(formData, "email"),
    password: formString(formData, "password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: "Email ou mot de passe incorrect." };
  }

  const next = formString(formData, "next") || "/";
  redirect(safeNextPath(next));
}

export async function signUp(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    email: formString(formData, "email"),
    password: formString(formData, "password"),
    full_name: formString(formData, "full_name"),
    intent: formString(formData, "intent") || "patient",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/callback?next=${encodeURIComponent(
        parsed.data.intent === "company" ? "/pro/onboarding" : "/commander",
      )}`,
      data: {
        full_name: parsed.data.full_name,
        primary_role: parsed.data.intent === "company" ? "owner" : "patient",
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // If email confirmation is disabled, session exists → welcome email then redirect
  if (data.session && data.user) {
    await sendWelcomeEmailForUser({
      userId: data.user.id,
      email: parsed.data.email,
      fullName: parsed.data.full_name,
      primaryRole: parsed.data.intent === "company" ? "owner" : "patient",
      audienceHint: parsed.data.intent === "company" ? "company" : "patient",
    });
    redirect(parsed.data.intent === "company" ? "/pro/onboarding" : "/commander");
  }

  return {
    success:
      "Compte créé. Vérifiez votre email pour confirmer l’inscription, puis connectez-vous.",
  };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

const emailOnlySchema = z.object({
  email: z.string().email("Email invalide"),
});

/**
 * Envoie un email Bibulance (Resend + logo) avec lien de reset.
 * Si Resend n’est pas configuré, repli sur l’email Supabase par défaut.
 * Message toujours générique (ne révèle pas si l’email est connu).
 */
export async function requestPasswordReset(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = emailOnlySchema.safeParse({
    email: formString(formData, "email"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Email invalide" };
  }

  const branded = await sendBrandedPasswordResetEmail(parsed.data.email);

  if (branded.ok && branded.skipped === "not_configured") {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      { redirectTo: passwordResetRedirectTo() },
    );
    if (error) {
      console.warn("[auth] resetPasswordForEmail fallback:", error.message);
    }
  } else if (!branded.ok) {
    console.warn("[auth] branded reset email failed:", branded.error);
    // Ne pas bloquer l’UX avec un détail technique
  }

  return {
    success:
      "Si un compte existe pour cet email, vous recevrez un message de Bibulance pour choisir un nouveau mot de passe. Vérifiez aussi vos spams.",
  };
}

const newPasswordSchema = z
  .object({
    password: z.string().min(8, "Mot de passe : 8 caractères minimum"),
    confirm: z.string().min(8, "Confirmation requise"),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirm"],
  });

export async function updatePasswordAfterReset(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = newPasswordSchema.safeParse({
    password: formString(formData, "password"),
    confirm: formString(formData, "confirm"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error:
        "Lien expiré ou session absente. Demandez un nouveau lien « mot de passe oublié ».",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/compte");
}

export async function createCompanyAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const name = formString(formData, "name");
  const slug = formString(formData, "slug").toLowerCase();
  const siret = formString(formData, "siret") || null;

  if (name.length < 2) return { error: "Nom de société requis." };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { error: "Slug invalide (ex: ambulance-paris)." };
  }

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- RPC args until gen types
  const { error } = await (supabase as any).rpc("create_company", {
    p_name: name,
    p_slug: slug,
    p_siret: siret,
  });

  if (error) {
    if (error.message.includes("duplicate") || error.code === "23505") {
      return { error: "Ce slug est déjà utilisé." };
    }
    return { error: error.message };
  }

  redirect("/pro/missions");
}

export async function acceptInviteAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const token = formString(formData, "token");
  if (!token) return { error: "Jeton d’invitation manquant." };

  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- RPC args until gen types
  const { error } = await (supabase as any).rpc("accept_company_invite", {
    p_token: token,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/pro/missions");
}
