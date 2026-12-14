"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

import {
  updatePasswordAfterReset,
  type AuthActionState,
} from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: AuthActionState = {};

export function ResetPasswordForm() {
  const [ready, setReady] = useState<"loading" | "ready" | "missing">(
    "loading",
  );
  const [state, action, pending] = useActionState(
    updatePasswordAfterReset,
    initial,
  );

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function ensureSession() {
      // 1) Tokens éventuellement encore dans le hash (lien Site URL)
      const hashRaw = window.location.hash.replace(/^#/, "");
      if (hashRaw) {
        const hash = new URLSearchParams(hashRaw);
        const access_token = hash.get("access_token");
        const refresh_token = hash.get("refresh_token");
        if (access_token && refresh_token) {
          await supabase.auth.setSession({ access_token, refresh_token });
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}`,
          );
        }
      }

      // 2) Code PKCE arrivé directement sur cette page
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
          const clean = new URL(window.location.href);
          clean.searchParams.delete("code");
          window.history.replaceState(null, "", clean.pathname);
        }
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!cancelled) setReady(user ? "ready" : "missing");
    }

    void ensureSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!cancelled && session?.user) setReady("ready");
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  if (ready === "loading") {
    return (
      <p className="text-sm font-medium text-muted">
        Vérification du lien sécurisé…
      </p>
    );
  }

  if (ready === "missing") {
    return (
      <div className="space-y-4">
        <Alert>
          Lien expiré ou invalide. Demandez un nouveau lien depuis la page « mot
          de passe oublié ».
        </Alert>
        <Link
          href="/forgot-password"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-ink px-4 text-sm font-semibold text-white"
        >
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {state.error ? <Alert>{state.error}</Alert> : null}

      <div>
        <Label htmlFor="password">Nouveau mot de passe</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="8 caractères minimum"
        />
      </div>

      <div>
        <Label htmlFor="confirm">Confirmer</Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
        />
      </div>

      <Button type="submit" className="w-full" loading={pending}>
        Enregistrer le mot de passe
      </Button>
    </form>
  );
}
