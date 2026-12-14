"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { cn } from "@/lib/utils";

const STACK_KEY = "bibulance.pro.pathStack";

function fallbackHref(pathname: string): string {
  if (pathname === "/pro/missions") return "/pro/missions";
  if (pathname.startsWith("/pro/")) return "/pro/missions";
  return "/pro/missions";
}

function readStack(): string[] {
  try {
    const raw = sessionStorage.getItem(STACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((p): p is string => typeof p === "string")
      : [];
  } catch {
    return [];
  }
}

function writeStack(stack: string[]) {
  try {
    sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-40)));
  } catch {
    /* ignore */
  }
}

/**
 * Retour permanent côté régulation : suit la navigation interne,
 * sinon revient vers Missions.
 */
export function ProBackButton({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname() || "/pro/missions";
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    const stack = readStack();
    if (stack[stack.length - 1] !== pathname) {
      stack.push(pathname);
      writeStack(stack);
    }
    const prior = stack.filter((p) => p !== pathname);
    const fallback = fallbackHref(pathname);
    setCanGoBack(prior.length > 0 || fallback !== pathname);
  }, [pathname]);

  function handleBack() {
    const stack = readStack();
    while (stack.length > 0 && stack[stack.length - 1] === pathname) {
      stack.pop();
    }
    const prev = stack.pop();
    writeStack(stack);

    if (prev && prev !== pathname) {
      router.push(prev);
      return;
    }

    const fallback = fallbackHref(pathname);
    if (fallback !== pathname) {
      router.push(fallback);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      disabled={!canGoBack}
      className={cn(
        "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-sm font-semibold text-ink transition",
        "hover:border-accent hover:bg-accent-soft/40",
        "disabled:cursor-default disabled:opacity-40 disabled:hover:border-border disabled:hover:bg-white",
        className,
      )}
      aria-label="Retour à l’écran précédent"
    >
      <ChevronLeft className="h-5 w-5 shrink-0" strokeWidth={2.2} />
      Retour
    </button>
  );
}
