import { BookingFormConfigForm } from "@/components/pro/settings/booking-form-config";
import { loadSettingsCompany } from "@/lib/company/load-settings-context";
import { resolvedBookingForm } from "@/lib/company/settings";

export default async function SettingsFormulairePage() {
  const { settings, isAdmin } = await loadSettingsCompany();

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold text-ink">
          Formulaire de commande
        </h2>
        <p className="text-sm text-muted">
          Champs optionnels demandés aux particuliers pour votre société.
        </p>
      </div>
      <BookingFormConfigForm
        readOnly={!isAdmin}
        fields={resolvedBookingForm(settings)}
      />
    </div>
  );
}
