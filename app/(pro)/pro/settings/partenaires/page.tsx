import { PartnersForm } from "@/components/pro/settings/partners-form";
import {
  acceptsOnlineBooking,
  isInPartnerPool,
} from "@/lib/company/settings";
import { loadSettingsCompany } from "@/lib/company/load-settings-context";
import { listBookableCompanies } from "@/lib/missions/service";

export default async function SettingsPartenairesPage() {
  const { settings, isAdmin, company, supabase } = await loadSettingsCompany();

  let partners: { id: string; name: string; slug: string }[] = [];
  try {
    partners = (await listBookableCompanies(supabase)).filter(
      (c) => c.id !== company.id,
    );
  } catch {
    partners = [];
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Entreprises partenaires
          </h2>
          <p className="text-sm text-muted">
            Visibilité de votre société et sociétés actives sur Bibulance.
          </p>
        </div>
        <PartnersForm
          readOnly={!isAdmin}
          acceptOnlineBooking={acceptsOnlineBooking(settings)}
          partnerPoolOptIn={isInPartnerPool(settings)}
        />
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-ink">
          Sociétés visibles sur le réseau
        </h3>
        {partners.length === 0 ? (
          <p className="text-sm text-muted">
            Aucune autre société bookable pour le moment.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {partners.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium text-ink">{p.name}</p>
                  <p className="text-xs text-muted">/{p.slug}</p>
                </div>
                <span className="rounded-md bg-mint-soft px-2 py-1 text-xs font-semibold uppercase text-success">
                  Active
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted">
          Coordonnées détaillées des partenaires : uniquement ce que chaque
          société publie via son fiche et son slug public.
        </p>
      </div>
    </div>
  );
}
