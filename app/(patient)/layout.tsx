import { Logo } from "@/components/brand/logo";
import { EmergencyBanner } from "@/components/patient/emergency-banner";
import { PatientBackButton } from "@/components/patient/patient-back-button";
import { PatientNav } from "@/components/patient/patient-nav";

import "./patient.css";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="patient-app flex min-h-full flex-1 flex-col">
      <a
        href="#contenu-principal"
        className="absolute left-4 top-4 z-50 -translate-y-[200%] rounded-lg bg-[var(--accent)] px-4 py-3 font-bold text-[var(--accent-foreground)] focus:translate-y-0"
      >
        Aller au contenu principal
      </a>

      <header className="sticky top-0 z-30 border-b-2 border-[var(--border)] bg-[var(--card)] px-4 py-3">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <PatientBackButton />
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <Logo variant="full" href="/commander" size="sm" />
            <p className="hidden text-sm font-semibold text-[var(--muted)] sm:block">
              Espace patient
            </p>
          </div>
        </div>
      </header>

      <main
        id="contenu-principal"
        className="mx-auto w-full max-w-lg flex-1 px-4 py-6"
        tabIndex={-1}
      >
        <EmergencyBanner />
        {children}
      </main>

      <PatientNav />
    </div>
  );
}
