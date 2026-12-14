"use client";

import { updateNotificationsAction } from "@/lib/company/settings-actions";
import { SettingsFormShell } from "@/components/pro/settings/settings-form-shell";

const OPTIONS = [
  {
    name: "new_request",
    label: "Nouvelles demandes",
    hint: "Une mission arrive dans votre file",
  },
  {
    name: "modification",
    label: "Modifications",
    hint: "Changement d’horaire, adresse ou véhicule",
  },
  {
    name: "cancellation",
    label: "Annulations",
    hint: "Mission annulée ou refusée",
  },
  {
    name: "status_change",
    label: "Changements de statut",
    hint: "Acceptée, en trajet, terminée…",
  },
] as const;

export function NotificationsForm({
  values,
  readOnly,
}: {
  values: Record<(typeof OPTIONS)[number]["name"], boolean>;
  readOnly?: boolean;
}) {
  return (
    <SettingsFormShell
      action={updateNotificationsAction}
      disabled={readOnly}
    >
      <fieldset disabled={readOnly} className="space-y-3">
        {OPTIONS.map((opt) => (
          <label
            key={opt.name}
            className="flex items-start gap-3 rounded-lg border border-border bg-background p-3"
          >
            <input
              type="checkbox"
              name={opt.name}
              defaultChecked={values[opt.name]}
              className="mt-1 h-4 w-4"
            />
            <span>
              <span className="block font-medium text-ink">{opt.label}</span>
              <span className="mt-0.5 block text-sm text-muted">{opt.hint}</span>
            </span>
          </label>
        ))}
        <p className="text-xs text-muted">
          Ces préférences sont enregistrées pour votre société et utilisées
          lorsque les alertes email régulation sont actives.
        </p>
      </fieldset>
    </SettingsFormShell>
  );
}
