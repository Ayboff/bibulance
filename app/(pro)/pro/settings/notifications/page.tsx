import { NotificationsForm } from "@/components/pro/settings/notifications-form";
import { loadSettingsCompany } from "@/lib/company/load-settings-context";
import { resolvedNotifications } from "@/lib/company/settings";

export default async function SettingsNotificationsPage() {
  const { settings, isAdmin } = await loadSettingsCompany();

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold text-ink">Notifications</h2>
        <p className="text-sm text-muted">
          Préférences pour nouvelles demandes, modifications et statuts.
        </p>
      </div>
      <NotificationsForm
        readOnly={!isAdmin}
        values={resolvedNotifications(settings)}
      />
    </div>
  );
}
