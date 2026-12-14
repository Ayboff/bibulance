"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export const SETTINGS_SECTIONS = [
  {
    href: "/pro/settings/organisation",
    label: "Mon organisation",
    hint: "Identité et coordonnées",
  },
  {
    href: "/pro/settings/utilisateurs",
    label: "Utilisateurs et permissions",
    hint: "Rôles et accès",
  },
  {
    href: "/pro/settings/partenaires",
    label: "Entreprises partenaires",
    hint: "Réseau et visibilité",
  },
  {
    href: "/pro/settings/vehicules",
    label: "Véhicules et moyens",
    hint: "Parc et équipements",
  },
  {
    href: "/pro/settings/zones",
    label: "Zones d’intervention",
    hint: "Départements et communes",
  },
  {
    href: "/pro/settings/transports",
    label: "Types de transport",
    hint: "VSL, TPMR, ambulance",
  },
  {
    href: "/pro/settings/formulaire",
    label: "Formulaire de commande",
    hint: "Champs patient",
  },
  {
    href: "/pro/settings/notifications",
    label: "Notifications",
    hint: "Alertes régulation",
  },
  {
    href: "/pro/settings/securite",
    label: "Sécurité et confidentialité",
    hint: "Accès et journal",
  },
] as const;

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Sous-rubriques paramètres"
      className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0"
    >
      {SETTINGS_SECTIONS.map((section) => {
        const active =
          pathname === section.href || pathname.startsWith(`${section.href}/`);
        return (
          <Link
            key={section.href}
            href={section.href}
            className={cn(
              "min-w-[11rem] shrink-0 rounded-xl border px-3 py-2.5 transition md:min-w-0",
              active
                ? "border-ring bg-accent-soft text-accent"
                : "border-border bg-card text-ink hover:bg-background",
            )}
            aria-current={active ? "page" : undefined}
          >
            <p className="text-sm font-semibold leading-tight">{section.label}</p>
            <p
              className={cn(
                "mt-0.5 text-xs",
                active ? "text-accent/80" : "text-muted",
              )}
            >
              {section.hint}
            </p>
          </Link>
        );
      })}
    </nav>
  );
}
