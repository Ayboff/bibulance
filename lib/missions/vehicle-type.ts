import type { VehicleType } from "@/types/database";

/** Ordre d’affichage patient / flotte (besoin croissant). */
export const VEHICLE_TYPES: readonly VehicleType[] = [
  "VSL",
  "TPMR",
  "AMB",
] as const;

export function vehicleTypeLabel(
  type: string | null | undefined,
): string {
  switch ((type ?? "").toUpperCase()) {
    case "AMB":
    case "AMBULANCE":
      return "Ambulance";
    case "TPMR":
      return "TPMR (mobilité réduite)";
    case "VSL":
    default:
      return "Voiture sanitaire (VSL)";
  }
}

export function vehicleTypeShortLabel(
  type: string | null | undefined,
): string {
  switch ((type ?? "").toUpperCase()) {
    case "AMB":
    case "AMBULANCE":
      return "Ambulance";
    case "TPMR":
      return "TPMR";
    case "VSL":
    default:
      return "VSL";
  }
}

export function vehicleTypePatientHint(type: VehicleType): string {
  switch (type) {
    case "VSL":
      return "Pour une personne qui peut s’asseoir";
    case "TPMR":
      return "Fauteuil roulant ou mobilité réduite";
    case "AMB":
      return "Pour une personne allongée ou avec soins";
  }
}

export type PatientSpecialtyKey =
  | "accompagnant"
  | "fauteuil"
  | "oxygene";

/** Besoins proposés selon le type de véhicule (commande patient). */
export const PATIENT_SPECIALTY_OPTIONS: ReadonlyArray<{
  key: PatientSpecialtyKey;
  label: string;
}> = [
  { key: "accompagnant", label: "Accompagnant" },
  { key: "fauteuil", label: "Fauteuil roulant" },
  { key: "oxygene", label: "Oxygène" },
];

/** En VSL, seul l’accompagnant est proposé (pas fauteuil / oxygène). */
export function specialtiesAllowedForVehicle(
  type: VehicleType | string,
): readonly PatientSpecialtyKey[] {
  if (type === "VSL" || type === "vsl") return ["accompagnant"];
  return ["accompagnant", "fauteuil", "oxygene"];
}

export function sanitizeSpecialtiesForVehicle<
  T extends Partial<Record<PatientSpecialtyKey, boolean | undefined>>,
>(type: VehicleType | string, specialties: T | null | undefined): T {
  const allowed = new Set(specialtiesAllowedForVehicle(type));
  const source = specialties ?? ({} as T);
  const next = { ...source } as T;
  for (const key of PATIENT_SPECIALTY_OPTIONS.map((o) => o.key)) {
    if (!allowed.has(key)) {
      (next as Record<string, boolean | undefined>)[key] = false;
    }
  }
  return next;
}
