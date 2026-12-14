import { OrganisationForm } from "@/components/pro/settings/organisation-form";
import { loadSettingsCompany } from "@/lib/company/load-settings-context";
import { getPublicSiteUrl } from "@/lib/site-url";

export default async function SettingsOrganisationPage() {
  const { company, settings, isAdmin } = await loadSettingsCompany();
  const site = getPublicSiteUrl();

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold text-ink">Mon organisation</h2>
        <p className="text-sm text-muted">
          Identité, coordonnées et informations administratives.
        </p>
      </div>

      {!isAdmin ? (
        <p className="text-sm text-muted">
          Lecture seule — seuls owner/admin peuvent modifier.
        </p>
      ) : null}

      <OrganisationForm
        readOnly={!isAdmin}
        initial={{
          name: company.name,
          slug: company.slug,
          siret: company.siret ?? "",
          address: settings.address ?? "",
          phone: settings.phone ?? "",
          email: settings.email ?? "",
          logo_url: settings.logo_url ?? "",
          pec_default_offset_minutes:
            settings.pec_default_offset_minutes ?? 45,
        }}
      />

      <div className="rounded-lg border border-border bg-background p-3 text-sm">
        <p className="font-medium text-ink">Lien commande patient</p>
        <p className="mt-1 break-all font-mono text-xs text-muted">
          {site}/c/{company.slug}
        </p>
      </div>
    </div>
  );
}
