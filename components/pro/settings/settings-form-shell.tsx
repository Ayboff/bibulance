"use client";

import { useActionState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type ActionState = { error?: string; success?: string };

export function SettingsFormShell({
  action,
  children,
  submitLabel = "Enregistrer",
  disabled,
}: {
  action: (
    prev: ActionState,
    formData: FormData,
  ) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel?: string;
  disabled?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}
      {children}
      {!disabled ? (
        <Button type="submit" loading={pending}>
          {submitLabel}
        </Button>
      ) : null}
    </form>
  );
}
