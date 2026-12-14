import { VehicleMeansForm } from "@/components/pro/settings/vehicle-means-form";
import { loadSettingsCompany } from "@/lib/company/load-settings-context";
import { resolvedVehicleMeans } from "@/lib/company/settings";
import { listCompanyVehicles } from "@/lib/missions/service";
import { vehicleTypeShortLabel } from "@/lib/missions/vehicle-type";

export default async function SettingsVehiculesPage() {
  const { company, settings, isAdmin, supabase, session } =
    await loadSettingsCompany();

  const vehicles = await listCompanyVehicles(supabase, company.id);

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="text-lg font-semibold text-ink">Parc déclaré</h2>
          <p className="text-sm text-muted">
            Véhicules de la société (même source que la rubrique Parc). La
            création / planning reste dans Parc.
          </p>
        </div>
        {vehicles.length === 0 ? (
          <p className="text-sm text-muted">
            Aucun véhicule. Ajoutez-en depuis Parc.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {vehicles.map((v) => (
              <li
                key={v.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">{v.code}</p>
                  <p className="text-muted">
                    {vehicleTypeShortLabel(v.vehicle_type)}
                  </p>
                </div>
                <span
                  className={
                    v.is_active
                      ? "rounded-md bg-mint-soft px-2 py-1 text-xs font-semibold uppercase text-success"
                      : "rounded-md bg-background px-2 py-1 text-xs font-semibold uppercase text-muted"
                  }
                >
                  {v.is_active ? "Actif" : "Inactif"}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted">
          Connecté : {session.email ?? session.userId}
        </p>
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Moyens et équipements
          </h2>
          <p className="text-sm text-muted">
            Capacités et équipements déclarés par type de véhicule.
          </p>
        </div>
        <VehicleMeansForm
          readOnly={!isAdmin}
          means={resolvedVehicleMeans(settings)}
        />
      </div>
    </div>
  );
}
