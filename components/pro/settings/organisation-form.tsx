"use client";

import { updateOrganisationAction } from "@/lib/company/settings-actions";
import { SettingsFormShell } from "@/components/pro/settings/settings-form-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function OrganisationForm({
  initial,
  readOnly,
}: {
  initial: {
    name: string;
    slug: string;
    siret: string;
    address: string;
    phone: string;
    email: string;
    logo_url: string;
    pec_default_offset_minutes: number;
  };
  readOnly?: boolean;
}) {
  return (
    <SettingsFormShell action={updateOrganisationAction} disabled={readOnly}>
      <fieldset disabled={readOnly} className="space-y-4">
        <div>
          <Label htmlFor="name">Nom de la société</Label>
          <Input id="name" name="name" required defaultValue={initial.name} />
        </div>
        <div>
          <Label htmlFor="slug">Identifiant public (slug)</Label>
          <Input
            id="slug"
            name="slug"
            required
            defaultValue={initial.slug}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          />
          <p className="mt-1 text-xs text-muted">
            Lien patient : /c/{initial.slug || "…"}
          </p>
        </div>
        <div>
          <Label htmlFor="siret">SIRET</Label>
          <Input id="siret" name="siret" defaultValue={initial.siret} />
        </div>
        <div>
          <Label htmlFor="address">Adresse</Label>
          <Input id="address" name="address" defaultValue={initial.address} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="phone">Téléphone</Label>
            <Input id="phone" name="phone" defaultValue={initial.phone} />
          </div>
          <div>
            <Label htmlFor="email">E-mail société</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={initial.email}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="logo_url">URL du logo</Label>
          <Input
            id="logo_url"
            name="logo_url"
            type="url"
            placeholder="https://…"
            defaultValue={initial.logo_url}
          />
        </div>
        <div>
          <Label htmlFor="pec_default_offset_minutes">
            Décalage PEC par défaut (minutes avant RDV)
          </Label>
          <Input
            id="pec_default_offset_minutes"
            name="pec_default_offset_minutes"
            type="number"
            min={0}
            max={240}
            defaultValue={initial.pec_default_offset_minutes}
          />
        </div>
      </fieldset>
    </SettingsFormShell>
  );
}
