"use client";

import { updateZonesAction } from "@/lib/company/settings-actions";
import { SettingsFormShell } from "@/components/pro/settings/settings-form-shell";
import { Label } from "@/components/ui/label";

export function ZonesForm({
  departments,
  cities,
  postalCodes,
  readOnly,
}: {
  departments: string[];
  cities: string[];
  postalCodes: string[];
  readOnly?: boolean;
}) {
  return (
    <SettingsFormShell action={updateZonesAction} disabled={readOnly}>
      <fieldset disabled={readOnly} className="space-y-4">
        <div>
          <Label htmlFor="departments">Départements</Label>
          <textarea
            id="departments"
            name="departments"
            rows={3}
            defaultValue={departments.join("\n")}
            placeholder={"75\n92\n93"}
            className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-base"
          />
        </div>
        <div>
          <Label htmlFor="cities">Villes / communes</Label>
          <textarea
            id="cities"
            name="cities"
            rows={3}
            defaultValue={cities.join("\n")}
            placeholder={"Paris\nBoulogne-Billancourt"}
            className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-base"
          />
        </div>
        <div>
          <Label htmlFor="postal_codes">Codes postaux</Label>
          <textarea
            id="postal_codes"
            name="postal_codes"
            rows={3}
            defaultValue={postalCodes.join("\n")}
            placeholder={"75001\n92100"}
            className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-base"
          />
          <p className="mt-1 text-xs text-muted">
            Une valeur par ligne, ou séparées par des virgules.
          </p>
        </div>
      </fieldset>
    </SettingsFormShell>
  );
}
