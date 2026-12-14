import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

/**
 * Point d’entrée unique des liens email Supabase (confirm / recovery).
 * Gère ?code= (PKCE) et ?token_hash=&type= (OTP).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const nextRaw = searchParams.get("next") ?? "/reset-password";
  const next = nextRaw.startsWith("/") ? nextRaw : "/reset-password";

  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();
  let ok = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
    if (error) {
      console.warn("[auth/confirm] exchangeCodeForSession:", error.message);
    }
  } else if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    ok = !error;
    if (error) {
      console.warn("[auth/confirm] verifyOtp:", error.message);
    }
  }

  if (ok) {
    return NextResponse.redirect(`${origin}${next}`);
  }

  const fail = new URL("/forgot-password", origin);
  fail.searchParams.set("error", "recovery_link");
  return NextResponse.redirect(fail);
}
