/**
 * Origine publique utilisée dans les liens email Auth (reset, confirm).
 * Doit correspondre au Site URL Supabase (ex. https://bibulance.vercel.app).
 */
export function getAuthAppOrigin(): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");

  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) {
    const host = vercel.replace(/^https?:\/\//, "");
    return `https://${host}`;
  }

  return "http://localhost:3000";
}

export function passwordResetRedirectTo(origin = getAuthAppOrigin()): string {
  // Chemin stable sans query imbriquée trop fragile pour Supabase
  return `${origin}/auth/confirm?next=${encodeURIComponent("/reset-password")}`;
}
