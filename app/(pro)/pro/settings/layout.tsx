import { redirect } from "next/navigation";

import { SettingsNav } from "@/components/pro/settings/settings-nav";
import { getSessionContext } from "@/lib/auth/session";

export default async function ProSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionContext();
  if (!session?.isStaff || !session.activeCompanyId) {
    redirect("/pro/onboarding");
  }

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Paramètres</h1>
        <p className="text-muted">
          Configuration de votre société — isolée à votre organisation.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="md:sticky md:top-20 md:self-start">
          <SettingsNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
