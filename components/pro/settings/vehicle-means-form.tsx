"use client";

import { updateVehicleMeansAction } from "@/lib/company/settings-actions";
import type { VehicleMeansConfig } from "@/lib/company/settings";
import {
  vehicleTypeLabel,
  VEHICLE_TYPES,
} from "@/lib/missions/vehicle-type";
import { SettingsFormShell } from "@/components/pro/settings/settings-form-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { VehicleType } from "@/types/database";

export function VehicleMeansForm({
  means,
  readOnly,
}: {
  means: Record<VehicleType, VehicleMeansConfig>;
  readOnly?: boolean;
}) {
  return (
    <SettingsFormShell action={updateVehicleMeansAction} disabled={readOnly}>
      <fieldset disabled={readOnly} className="space-y-5">
        {VEHICLE_TYPES.map((type) => {
          const m = means[type];
          return (
            <div
              key={type}
              className="space-y-3 rounded-lg border border-border bg-background p-4"
            >
              <p className="font-semibold text-ink">{vehicleTypeLabel(type)}</p>
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name={`${type}_enabled`}
                    defaultChecked={m.enabled}
                  />
                  Proposé
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name={`${type}_available`}
                    defaultChecked={m.declared_available}
                  />
                  Disponibilité déclarée
                </label>
              </div>
              <div>
                <Label htmlFor={`${type}_capacity`}>Capacité / notes</Label>
                <Input
                  id={`${type}_capacity`}
                  name={`${type}_capacity`}
                  defaultValue={m.capacity_note}
                  placeholder="Ex. 1 brancard, 1 accompagnant"
                />
              </div>
              <div>
                <Label htmlFor={`${type}_equipment`}>
                  Équipements (séparés par virgule)
                </Label>
                <Input
                  id={`${type}_equipment`}
                  name={`${type}_equipment`}
                  defaultValue={m.equipment.join(", ")}
                  placeholder="O₂, brancard, chaise"
                />
              </div>
            </div>
          );
        })}
      </fieldset>
    </SettingsFormShell>
  );
}
