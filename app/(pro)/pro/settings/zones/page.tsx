import { ZonesForm } from "@/components/pro/settings/zones-form";
import { loadSettingsCompany } from "@/lib/company/load-settings-context";

export default async function SettingsZonesPage() {
  const { settings, isAdmin } = await loadSettingsCompany();
  const zones = settings.intervention_zones ?? {
    departments: [],
    cities: [],
    postal_codes: [],
  };

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold text-ink">Zones d’intervention</h2>
        <p className="text-sm text-muted">
          Départements, communes et codes postaux couverts par votre société.
        </p>
      </div>
      <ZonesForm
        readOnly={!isAdmin}
        departments={zones.departments}
        cities={zones.cities}
        postalCodes={zones.postal_codes}
      />
    </div>
  );
}
