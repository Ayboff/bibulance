import { describe, expect, it } from "vitest";

import { normalizeVehicleType } from "@/lib/missions/schema";
import {
  sanitizeSpecialtiesForVehicle,
  specialtiesAllowedForVehicle,
  vehicleTypeLabel,
  vehicleTypePatientHint,
  vehicleTypeShortLabel,
  VEHICLE_TYPES,
} from "@/lib/missions/vehicle-type";

describe("vehicle types incl. TPMR", () => {
  it("lists VSL, TPMR and AMB for patient choice", () => {
    expect(VEHICLE_TYPES).toEqual(["VSL", "TPMR", "AMB"]);
  });

  it("normalizes transport aliases", () => {
    expect(normalizeVehicleType("TPMR")).toBe("TPMR");
    expect(normalizeVehicleType("tpmr")).toBe("TPMR");
    expect(normalizeVehicleType("AMB")).toBe("AMB");
    expect(normalizeVehicleType("ambulance")).toBe("AMB");
    expect(normalizeVehicleType("VSL")).toBe("VSL");
    expect(normalizeVehicleType("vsl")).toBe("VSL");
  });

  it("exposes clear patient-facing labels", () => {
    expect(vehicleTypeLabel("TPMR")).toBe("TPMR (mobilité réduite)");
    expect(vehicleTypeShortLabel("TPMR")).toBe("TPMR");
    expect(vehicleTypePatientHint("TPMR")).toMatch(/fauteuil|mobilité/i);
    expect(vehicleTypeLabel("AMB")).toBe("Ambulance");
    expect(vehicleTypeLabel("VSL")).toMatch(/VSL/);
  });

  it("limits VSL needs to accompagnant only", () => {
    expect(specialtiesAllowedForVehicle("VSL")).toEqual(["accompagnant"]);
    expect(
      sanitizeSpecialtiesForVehicle("VSL", {
        accompagnant: true,
        fauteuil: true,
        oxygene: true,
      }),
    ).toEqual({
      accompagnant: true,
      fauteuil: false,
      oxygene: false,
    });
    expect(specialtiesAllowedForVehicle("AMB")).toContain("oxygene");
    expect(specialtiesAllowedForVehicle("TPMR")).toContain("fauteuil");
  });
});
