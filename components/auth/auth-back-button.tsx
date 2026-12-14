"use client";

import { useRouter } from "next/navigation";

/** Retour simple sur les écrans login / inscription. */
export function AuthBackButton({ href = "/" }: { href?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-sm font-semibold text-ink"
      onClick={() => {
        if (
          typeof window !== "undefined" &&
          document.referrer.startsWith(window.location.origin)
        ) {
          router.back();
          return;
        }
        router.push(href);
      }}
      aria-label="Retour"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M15 18l-6-6 6-6"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Retour
    </button>
  );
}
