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
