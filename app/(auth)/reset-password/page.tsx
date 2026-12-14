import Link from "next/link";

import { AuthBackButton } from "@/components/auth/auth-back-button";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Logo } from "@/components/brand/logo";
import { getSessionContext } from "@/lib/auth/session";

export default async function ResetPasswordPage() {
  const session = await getSessionContext();

  return (
    <main className="brand-surface flex min-h-full flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
        <div className="animate-brand-fade-up space-y-4">
          <AuthBackButton href="/login" />
          <Logo variant="full" priority />
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">
              Nouveau mot de passe
            </h1>
            <p className="text-muted">
              Choisissez un mot de passe pour retrouver l’accès à votre compte.
            </p>
          </div>
        </div>

        <div className="animate-brand-fade-up-delay brand-card space-y-4 p-6">
          {session ? (
            <ResetPasswordForm />
          ) : (
            <div className="space-y-4">
              <p className="rounded-xl border border-danger/30 bg-[#fdf2f4] px-4 py-3 text-sm font-medium text-[#8f3d4a]">
                Lien expiré ou invalide. Demandez un nouveau lien depuis la page
                « mot de passe oublié ».
              </p>
              <Link
                href="/forgot-password"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white"
              >
                Demander un nouveau lien
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
