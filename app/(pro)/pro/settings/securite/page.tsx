import { loadSettingsCompany } from "@/lib/company/load-settings-context";
import { formatParisDateTime } from "@/lib/missions/timezone";

export default async function SettingsSecuritePage() {
  const { company, settings, supabase, session } = await loadSettingsCompany();

  const { data: members } = await supabase
    .from("company_memberships")
    .select("id, role, is_active, user_id, created_at")
    .eq("company_id", company.id)
    .eq("is_active", true);

  const userIds = (members ?? []).map((m) => m.user_id);
  let profiles: { id: string; email: string | null; full_name: string | null }[] =
    [];
  if (userIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);
    profiles = data ?? [];
  }
  const profileMap = new Map(profiles.map((p) => [p.id, p]));

  const { data: events } = await supabase
    .from("mission_events")
    .select("id, event_type, created_at, actor_id, mission_id, payload")
    .eq("company_id", company.id)
    .order("created_at", { ascending: false })
    .limit(30);

  const settingsAudit = settings.audit_log ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Sécurité et confidentialité
          </h2>
          <p className="text-sm text-muted">
            Accès actifs et journal des modifications — données réelles
            uniquement.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-background p-3 text-sm">
          <p className="font-medium text-ink">Session en cours</p>
          <p className="mt-1 text-muted">
            {session.email ?? session.userId} · rôle {session.activeRole}
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-ink">Accès actifs</h3>
        <ul className="divide-y divide-border">
          {(members ?? []).map((m) => {
            const p = profileMap.get(m.user_id);
            return (
              <li key={m.id} className="flex justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">
                    {p?.full_name ?? p?.email ?? m.user_id}
                  </p>
                  <p className="text-muted">{p?.email}</p>
                </div>
                <span className="text-xs font-semibold uppercase text-accent">
                  {m.role}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-ink">
          Journal des paramètres
        </h3>
        {settingsAudit.length === 0 ? (
          <p className="text-sm text-muted">
            Aucune modification de paramètres enregistrée pour l’instant.
          </p>
        ) : (
          <ul className="space-y-2">
            {settingsAudit.map((entry, i) => (
              <li
                key={`${entry.at}-${i}`}
                className="rounded-lg bg-background p-3 text-sm"
              >
                <p className="font-medium text-ink">{entry.summary}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatParisDateTime(entry.at)}
                  {entry.actor_label ? ` · ${entry.actor_label}` : ""}
                  {` · ${entry.action}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-ink">
          Journal missions (récent)
        </h3>
        {(events ?? []).length === 0 ? (
          <p className="text-sm text-muted">Aucun événement mission récent.</p>
        ) : (
          <ul className="space-y-2">
            {(events ?? []).map((ev) => (
              <li
                key={ev.id}
                className="rounded-lg bg-background p-3 text-sm"
              >
                <p className="font-medium text-ink">{ev.event_type}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatParisDateTime(ev.created_at)} · mission{" "}
                  {ev.mission_id.slice(0, 8)}…
                </p>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted">
          L’historique des connexions Auth n’est pas exposé par Supabase dans
          cette app — seuls les accès et journaux métier ci-dessus sont
          affichés.
        </p>
      </div>
    </div>
  );
}
