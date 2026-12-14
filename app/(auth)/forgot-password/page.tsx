import Link from "next/link";

import { AuthBackButton } from "@/components/auth/auth-back-button";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { Logo } from "@/components/brand/logo";

type SearchParams = Promise<{ error?: string }>;

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  return (
    <main className="brand-surface flex min-h-full flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-12">
        <div className="animate-brand-fade-up space-y-4">
          <AuthBackButton href="/login" />
          <Logo variant="full" priority />
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">
              Mot de passe oublié
            </h1>
            <p className="text-muted">
              Indiquez l’email de votre compte Bibulance. Si un compte existe,
              vous recevrez un lien pour en choisir un nouveau.
            </p>
          </div>
        </div>

        <div className="animate-brand-fade-up-delay brand-card space-y-4 p-6">
          {params.error === "recovery_link" ? (
            <p className="rounded-xl border border-danger/30 bg-[#fdf2f4] px-4 py-3 text-sm font-medium text-[#8f3d4a]">
              Le lien de réinitialisation a expiré ou est invalide. Demandez-en
              un nouveau ci-dessous.
            </p>
          ) : null}
          <ForgotPasswordForm />
        </div>

        <p className="animate-brand-fade-up-delay-2 text-center text-sm text-muted">
          <Link href="/login" className="font-semibold text-ink underline">
            Retour à la connexion
          </Link>
        </p>
      </div>
    </main>
  );
}
