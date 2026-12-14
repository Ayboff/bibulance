"use client";

import { updatePartnersAction } from "@/lib/company/settings-actions";
import { SettingsFormShell } from "@/components/pro/settings/settings-form-shell";

export function PartnersForm({
  acceptOnlineBooking,
  partnerPoolOptIn,
  readOnly,
}: {
  acceptOnlineBooking: boolean;
  partnerPoolOptIn: boolean;
  readOnly?: boolean;
}) {
  return (
    <SettingsFormShell action={updatePartnersAction} disabled={readOnly}>
      <fieldset disabled={readOnly} className="space-y-4">
        <label className="flex items-start gap-3 rounded-lg border border-border bg-background p-3">
          <input
            type="checkbox"
            name="accept_online_booking"
            defaultChecked={acceptOnlineBooking}
            className="mt-1 h-4 w-4"
          />
          <span>
            <span className="block font-medium text-ink">
              Accepter les commandes en ligne
            </span>
            <span className="mt-0.5 block text-sm text-muted">
              Votre société apparaît dans la liste de choix patient. Le lien QR
              `/c/…` reste utilisable.
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3 rounded-lg border border-border bg-background p-3">
          <input
            type="checkbox"
            name="partner_pool_opt_in"
            defaultChecked={partnerPoolOptIn}
            className="mt-1 h-4 w-4"
          />
          <span>
            <span className="block font-medium text-ink">
              Participer au réseau partenaires
            </span>
            <span className="mt-0.5 block text-sm text-muted">
              Recevoir les demandes diffusées à plusieurs sociétés Bibulance.
            </span>
          </span>
        </label>
      </fieldset>
    </SettingsFormShell>
  );
}
