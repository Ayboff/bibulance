"use client";

import { useActionState } from "react";

import {
  createInviteAction,
  type InviteActionState,
} from "@/lib/auth/invite-actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: InviteActionState = {};

export function InviteMemberForm() {
  const [state, action, pending] = useActionState(createInviteAction, initial);

  return (
    <form action={action} className="space-y-4">
      {state.error && !state.token ? <Alert>{state.error}</Alert> : null}
      {state.success ? (
        <Alert tone={state.emailSent === false ? "info" : "success"}>
          {state.success}
          {state.emailSent === false && state.error ? (
            <span className="mt-1 block text-sm opacity-90">{state.error}</span>
          ) : null}
        </Alert>
      ) : null}
      {state.inviteUrl ? (
        <div className="rounded-lg border border-border bg-background p-3">
          <p className="text-xs font-semibold uppercase text-muted">
            Lien d’invitation
          </p>
          <p className="mt-1 break-all font-mono text-sm">{state.inviteUrl}</p>
          <p className="mt-2 text-xs text-muted">
            Le collaborateur doit se connecter (ou créer un compte) avec
            l’email invité, puis ouvrir ce lien.
          </p>
        </div>
      ) : null}

      <div>
        <Label htmlFor="email">Email du collaborateur</Label>
        <Input id="email" name="email" type="email" required />
      </div>

      <div>
        <Label htmlFor="role">Rôle</Label>
        <select
          id="role"
          name="role"
          className="min-h-11 w-full rounded-lg border border-border bg-card px-3 text-base"
          defaultValue="regulator"
        >
          <option value="regulator">Régulateur</option>
          <option value="admin">Admin</option>
          <option value="driver">Chauffeur</option>
        </select>
      </div>

      <Button type="submit" loading={pending}>
        Envoyer l’invitation
      </Button>
    </form>
  );
}
