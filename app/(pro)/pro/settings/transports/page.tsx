import { TransportsForm } from "@/components/pro/settings/transports-form";
import { loadSettingsCompany } from "@/lib/company/load-settings-context";
import { resolvedEnabledTransportTypes } from "@/lib/company/settings";

export default async function SettingsTransportsPage() {
  const { settings, isAdmin } = await loadSettingsCompany();

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold text-ink">Types de transport</h2>
        <p className="text-sm text-muted">
          Catégories proposées aux particuliers pour votre société.
        </p>
      </div>
      <TransportsForm
        readOnly={!isAdmin}
        enabled={resolvedEnabledTransportTypes(settings)}
      />
    </div>
  );
}
