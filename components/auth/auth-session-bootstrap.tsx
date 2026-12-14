"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

/**
 * Si Supabase renvoie sur le Site URL (accueil) avec des tokens dans le hash
 * ou un ?code=, on établit la session puis on envoie vers /reset-password.
 */
export function AuthSessionBootstrap() {
  const router = useRouter();
  const pathname = usePathname();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    if (typeof window === "undefined") return;

    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    const hashRaw = window.location.hash.replace(/^#/, "");
    const hash = hashRaw ? new URLSearchParams(hashRaw) : null;
    const hashType = hash?.get("type");
    const access_token = hash?.get("access_token");
    const refresh_token = hash?.get("refresh_token");

    const isRecoveryHash =
      Boolean(access_token && refresh_token) &&
      (hashType === "recovery" || hashType === "magiclink" || !hashType);

    const orphanCodeOnHome =
      Boolean(code) &&
      (pathname === "/" || pathname === "") &&
      !pathname.startsWith("/auth/");

    if (!isRecoveryHash && !orphanCodeOnHome) return;

    ran.current = true;

    void (async () => {
      try {
        if (orphanCodeOnHome && code) {
          const next = url.searchParams.get("next") || "/reset-password";
          router.replace(
            `/auth/confirm?code=${encodeURIComponent(code)}&next=${encodeURIComponent(next)}`,
          );
          return;
        }

        if (isRecoveryHash && access_token && refresh_token) {
          const supabase = createClient();
          const { error } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
          // Nettoie le hash sensible de la barre d’adresse
          window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}`,
          );
          if (!error) {
            router.replace("/reset-password");
            return;
          }
          console.warn("[auth] setSession recovery:", error.message);
          router.replace("/forgot-password?error=recovery_link");
        }
      } catch (err) {
        console.warn("[auth] recovery bootstrap failed", err);
        router.replace("/forgot-password?error=recovery_link");
      }
    })();
  }, [pathname, router]);

  return null;
}
