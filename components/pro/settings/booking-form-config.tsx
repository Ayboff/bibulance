"use client";

import { updateBookingFormAction } from "@/lib/company/settings-actions";
import type {
  BookingFormFieldConfig,
  BookingFormFieldId,
} from "@/lib/company/settings";
import { BOOKING_FORM_FIELD_IDS } from "@/lib/company/settings";
import { SettingsFormShell } from "@/components/pro/settings/settings-form-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const FIELD_HINTS: Record<BookingFormFieldId, string> = {
  patient_birthdate: "Sur l’étape patient",
  patient_social_security: "NIR / n° sécu",
  relative_relation: "Si commande pour un proche",
  specialties: "Accompagnant, fauteuil, oxygène",
};

export function BookingFormConfigForm({
  fields,
  readOnly,
}: {
  fields: Record<BookingFormFieldId, BookingFormFieldConfig>;
  readOnly?: boolean;
}) {
  return (
    <SettingsFormShell action={updateBookingFormAction} disabled={readOnly}>
      <fieldset disabled={readOnly} className="space-y-4">
        <p className="text-sm text-muted">
          Les champs essentiels (adresses, date, identité, téléphone) restent
          toujours demandés.
        </p>
        {BOOKING_FORM_FIELD_IDS.map((id) => {
          const field = fields[id];
          return (
            <div
              key={id}
              className="space-y-3 rounded-lg border border-border bg-background p-4"
            >
              <p className="text-sm font-semibold text-ink">{FIELD_HINTS[id]}</p>
              <div>
                <Label htmlFor={`${id}_label`}>Libellé</Label>
                <Input
                  id={`${id}_label`}
                  name={`${id}_label`}
                  defaultValue={field.label}
                  required
                />
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name={`${id}_visible`}
                    defaultChecked={field.visible}
                  />
                  Visible
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name={`${id}_required`}
                    defaultChecked={field.required}
                  />
                  Obligatoire
                </label>
              </div>
            </div>
          );
        })}
      </fieldset>
    </SettingsFormShell>
  );
}
