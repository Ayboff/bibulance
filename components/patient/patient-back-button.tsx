"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const STACK_KEY = "bibulance.patient.pathStack";

function fallbackHref(pathname: string): string {
  if (pathname.startsWith("/commander/succes")) return "/mes-transports";
  if (pathname.startsWith("/compte")) return "/commander";
  if (pathname.startsWith("/mes-transports")) return "/commander";
  if (pathname.startsWith("/commander")) return "/";
  return "/commander";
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
    sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-30)));
  } catch {
    /* ignore quota / private mode */
  }
}

function BackChevron() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M15 18l-6-6 6-6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Retour permanent dans l’espace patient (mobile inclus).
 * Suit la navigation interne (onglets), sinon page de repli.
 */
export function PatientBackButton() {
  const router = useRouter();
  const pathname = usePathname() || "/commander";

  useEffect(() => {
    const stack = readStack();
    if (stack[stack.length - 1] !== pathname) {
      stack.push(pathname);
      writeStack(stack);
    }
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

    router.push(fallbackHref(pathname));
  }

  return (
    <button
      type="button"
      className="patient-back-btn shrink-0"
      onClick={handleBack}
      aria-label="Retour à la page précédente"
    >
      <BackChevron />
      <span className="patient-back-btn-text">Retour</span>
    </button>
  );
}
