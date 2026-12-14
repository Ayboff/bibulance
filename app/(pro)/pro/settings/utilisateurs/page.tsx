import { InviteMemberForm } from "@/components/auth/invite-member-form";
import {
  AddExistingMemberForm,
  MembershipRowForm,
} from "@/components/pro/settings/membership-forms";
import { loadSettingsCompany } from "@/lib/company/load-settings-context";
import type { AppRole } from "@/types/database";

type MemberRow = {
  id: string;
  role: AppRole;
  is_active: boolean;
  user_id: string;
};

export default async function SettingsUtilisateursPage() {
  const { session, supabase, isAdmin, company } = await loadSettingsCompany();

  const { data: memberRows } = await supabase
    .from("company_memberships")
    .select("id, role, is_active, user_id")
    .eq("company_id", company.id)
    .order("created_at", { ascending: true });

  const members = (memberRows ?? []) as MemberRow[];
  const userIds = members.map((m) => m.user_id);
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

  let invites: {
    id: string;
    email: string;
    role: AppRole;
    token: string;
    expires_at: string;
  }[] = [];

  if (isAdmin) {
    const { data: inviteRows } = await supabase
      .from("company_invites")
      .select("id, email, role, token, expires_at")
      .eq("company_id", company.id)
      .is("accepted_at", null)
      .order("created_at", { ascending: false });
    invites = (inviteRows ?? []) as typeof invites;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-xl border border-border bg-card p-5">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Utilisateurs et permissions
          </h2>
          <p className="text-sm text-muted">
            Rôles, activation des accès — société {company.name}.
          </p>
        </div>

        <ul className="space-y-3">
          {members.map((m) => {
            const profile = profileMap.get(m.user_id);
            return (
              <MembershipRowForm
                key={m.id}
                canEdit={isAdmin}
                member={{
                  id: m.id,
                  role: m.role,
                  is_active: m.is_active,
                  user_id: m.user_id,
                  email: profile?.email ?? null,
                  full_name: profile?.full_name ?? null,
                }}
              />
            );
          })}
        </ul>

        {!isAdmin ? (
          <p className="text-sm text-muted">
            Connecté en tant que {session.activeRole} — modifications réservées
            aux administrateurs.
          </p>
        ) : null}
      </div>

      {isAdmin ? (
        <>
          <div className="space-y-4 rounded-xl border border-border bg-card p-5">
            <div>
              <h3 className="text-base font-semibold text-ink">
                Ajouter un compte existant
              </h3>
              <p className="text-sm text-muted">
                Pour une personne déjà inscrite sur Bibulance (sans attendre un
                email).
              </p>
            </div>
            <AddExistingMemberForm />
          </div>

          <div className="space-y-4 rounded-xl border border-border bg-card p-5">
            <div>
              <h3 className="text-base font-semibold text-ink">
                Inviter par email
              </h3>
              <p className="text-sm text-muted">
                Envoie un lien Bibulance si Resend est configuré.
              </p>
            </div>
            <InviteMemberForm />
          </div>

          {invites.length > 0 ? (
            <div className="space-y-3 rounded-xl border border-border bg-card p-5">
              <h3 className="text-base font-semibold text-ink">
                Invitations en attente
              </h3>
              <ul className="space-y-2">
                {invites.map((invite) => (
                  <li
                    key={invite.id}
                    className="rounded-lg bg-background p-3 text-sm"
                  >
                    <p className="font-medium">
                      {invite.email} · {invite.role}
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-muted">
                      /pro/invite?token={invite.token}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
