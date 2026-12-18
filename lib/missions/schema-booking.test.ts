import { describe, expect, it } from "vitest";

import { createPatientMissionSchema } from "@/lib/missions/schema";
import { isActiveUpcomingMission } from "@/lib/patient/status";

const base = {
  dispatch_mode: "specific" as const,
  booking_mode: "once" as const,
  company_id: "00000000-0000-4000-8000-000000000001",
  firstname: "Ada",
  lastname: "Lovelace",
  phone: "0612345678",
  depart_address: "10 rue de la Paix 75002 Paris",
  arrival_address: "Hôpital Saint-Louis Paris",
  date: "2099-06-15",
  time: "10:30",
  transport_type: "VSL" as const,
};

describe("createPatientMissionSchema regression", () => {
  it("requires a phone with at least 10 digits", () => {
    expect(createPatientMissionSchema.safeParse({ ...base, phone: "" }).success).toBe(
      false,
    );
    expect(
      createPatientMissionSchema.safeParse({ ...base, phone: "abcdef" }).success,
    ).toBe(false);
    expect(
      createPatientMissionSchema.safeParse({ ...base, phone: "061234567" }).success,
    ).toBe(false); // 9 digits
    expect(
      createPatientMissionSchema.safeParse({ ...base, phone: "06 12 34 56 78" })
        .success,
    ).toBe(true); // 10 digits
    expect(createPatientMissionSchema.safeParse(base).success).toBe(true);
    expect(
      createPatientMissionSchema.safeParse({
        ...base,
        transport_type: "TPMR",
      }).success,
    ).toBe(true);
  });

  it("strips fauteuil/oxygène when transport is VSL", () => {
    const r = createPatientMissionSchema.safeParse({
      ...base,
      transport_type: "VSL",
      specialties: {
        accompagnant: true,
        fauteuil: true,
        oxygene: true,
      },
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.specialties).toEqual({
        accompagnant: true,
        fauteuil: false,
        oxygene: false,
      });
    }
  });

  it("rejects letter-only NIR that would previously collapse to empty", () => {
    const r = createPatientMissionSchema.safeParse({
      ...base,
      patient_social_security: "abcdefghijklmno",
    });
    expect(r.success).toBe(false);
  });

  it("accepts spaced valid NIR", () => {
    const r = createPatientMissionSchema.safeParse({
      ...base,
      patient_social_security: "1 85 01 75 116 001 23",
    });
    expect(r.success).toBe(true);
  });
});

describe("isActiveUpcomingMission regression", () => {
  it("moves past-RDV trips to history; keeps in_progress; drops cancelled", () => {
    expect(
      isActiveUpcomingMission({
        status: "assigned",
        rdv_time: "2020-01-01T10:00:00.000Z",
        accepted_bibulance: true,
        external_payload: {},
      }),
    ).toBe(false);
    expect(
      isActiveUpcomingMission({
        status: "in_progress",
        rdv_time: "2020-01-01T10:00:00.000Z",
        accepted_bibulance: true,
        external_payload: {},
      }),
    ).toBe(true);
    expect(
      isActiveUpcomingMission({
        status: "assigned",
        rdv_time: "2099-01-01T10:00:00.000Z",
        accepted_bibulance: true,
        external_payload: {},
      }),
    ).toBe(true);
    expect(
      isActiveUpcomingMission({
        status: "cancelled",
        rdv_time: "2099-01-01T10:00:00.000Z",
        accepted_bibulance: false,
        external_payload: {},
      }),
    ).toBe(false);
    expect(
      isActiveUpcomingMission({
        status: "incoming",
        rdv_time: "2020-01-01T10:00:00.000Z",
        accepted_bibulance: false,
        external_payload: { dispatch_mode: "partners" },
      }),
    ).toBe(false);
  });
});
