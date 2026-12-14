"use client";

import { useActionState } from "react";

import {
  addExistingMemberAction,
  updateMembershipAction,
  type MembershipActionState,
} from "@/lib/company/membership-actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Member = {
  id: string;
  role: string;
  is_active: boolean;
  user_id: string;
  email: string | null;
  full_name: string | null;
};

export function MembershipRowForm({
  member,
  canEdit,
}: {
  member: Member;
  canEdit: boolean;
}) {
  const [state, action, pending] = useActionState(
    updateMembershipAction,
    {} as MembershipActionState,
  );
  const isOwner = member.role === "owner";

  return (
    <li className="space-y-3 rounded-lg border border-border bg-background p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium text-ink">
            {member.full_name ?? member.email ?? member.user_id}
          </p>
          <p className="text-sm text-muted">{member.email}</p>
        </div>
        <span className="rounded-md bg-accent-soft px-2 py-1 text-xs font-semibold uppercase text-accent">
          {member.role}
          {!member.is_active ? " · off" : ""}
        </span>
      </div>

      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}

      {isOwner || !canEdit ? null : (
        <form action={action} className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <input type="hidden" name="membership_id" value={member.id} />
          <div>
            <Label htmlFor={`role-${member.id}`}>Rôle</Label>
            <select
              id={`role-${member.id}`}
              name="role"
              defaultValue={
                member.role === "admin" ||
                member.role === "regulator" ||
                member.role === "driver"
                  ? member.role
                  : "regulator"
              }
              className="min-h-11 w-full rounded-lg border border-border bg-card px-3 text-base"
            >
              <option value="regulator">Régulateur</option>
              <option value="admin">Admin</option>
              <option value="driver">Chauffeur</option>
            </select>
          </div>
          <div>
            <Label htmlFor={`active-${member.id}`}>Accès</Label>
            <select
              id={`active-${member.id}`}
              name="is_active"
              defaultValue={member.is_active ? "true" : "false"}
              className="min-h-11 w-full rounded-lg border border-border bg-card px-3 text-base"
            >
              <option value="true">Actif</option>
              <option value="false">Désactivé</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button type="submit" variant="secondary" loading={pending}>
              Sauver
            </Button>
          </div>
        </form>
      )}
    </li>
  );
}

export function AddExistingMemberForm() {
  const [state, action, pending] = useActionState(
    addExistingMemberAction,
    {} as MembershipActionState,
  );

  return (
    <form action={action} className="space-y-4">
      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}
      <div>
        <Label htmlFor="add-email">Email d’un compte existant</Label>
        <Input id="add-email" name="email" type="email" required />
      </div>
      <div>
        <Label htmlFor="add-role">Rôle</Label>
        <select
          id="add-role"
          name="role"
          defaultValue="regulator"
          className="min-h-11 w-full rounded-lg border border-border bg-card px-3 text-base"
        >
          <option value="regulator">Régulateur</option>
          <option value="admin">Admin</option>
          <option value="driver">Chauffeur</option>
        </select>
      </div>
      <Button type="submit" loading={pending}>
        Ajouter à la société
      </Button>
    </form>
  );
}
