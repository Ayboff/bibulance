"use client";

import { updateTransportsAction } from "@/lib/company/settings-actions";
import {
  vehicleTypeLabel,
  vehicleTypePatientHint,
  VEHICLE_TYPES,
} from "@/lib/missions/vehicle-type";
import { SettingsFormShell } from "@/components/pro/settings/settings-form-shell";
import type { VehicleType } from "@/types/database";

export function TransportsForm({
  enabled,
  readOnly,
}: {
  enabled: VehicleType[];
  readOnly?: boolean;
}) {
  const set = new Set(enabled);
  return (
    <SettingsFormShell action={updateTransportsAction} disabled={readOnly}>
      <fieldset disabled={readOnly} className="space-y-3">
        {VEHICLE_TYPES.map((type) => (
          <label
            key={type}
            className="flex items-start gap-3 rounded-lg border border-border bg-background p-3"
          >
            <input
              type="checkbox"
              name={`transport_${type}`}
              defaultChecked={set.has(type)}
              className="mt-1 h-4 w-4"
            />
            <span>
              <span className="block font-medium text-ink">
                {vehicleTypeLabel(type)}
              </span>
              <span className="mt-0.5 block text-sm text-muted">
                {vehicleTypePatientHint(type)}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
    </SettingsFormShell>
  );
}
