import { describe, expect, it } from "vitest";

import {
  canReacceptRefusedMission,
  computeMissionKpis,
  isActiveForRegulation,
  isRdvPassed,
  toDateKey,
} from "@/lib/missions/dates";
import type { Mission } from "@/types/database";

function mission(partial: Partial<Mission> & Pick<Mission, "rdv_time">): Mission {
  return {
    id: "m1",
    company_id: "c1",
    status: "incoming",
    accepted_bibulance: false,
    platform_confirmation: false,
    assigned_vehicle_id: null,
    assigned_driver_id: null,
    source_platform: "bibulance_web",
    patient_first_name: "A",
    patient_last_name: "B",
    ...partial,
  } as Mission;
}

describe("isRdvPassed / isActiveForRegulation", () => {
  const now = Date.parse("2026-03-15T12:00:00.000Z");

  it("detects past and future RDV", () => {
    expect(isRdvPassed("2026-03-15T11:59:00.000Z", now)).toBe(true);
    expect(isRdvPassed("2026-03-15T12:00:00.000Z", now)).toBe(false);
    expect(isRdvPassed("2026-03-15T12:01:00.000Z", now)).toBe(false);
  });

  it("keeps in_progress on the active board after RDV", () => {
    const past = mission({
      rdv_time: "2026-03-15T10:00:00.000Z",
      status: "in_progress",
    });
    const pastIncoming = mission({
      rdv_time: "2026-03-15T10:00:00.000Z",
      status: "incoming",
    });
    expect(isActiveForRegulation(past, now)).toBe(true);
    expect(isActiveForRegulation(pastIncoming, now)).toBe(false);
  });

  it("moves refused missions to history immediately", () => {
    const refused = mission({
      rdv_time: "2026-03-15T14:00:00.000Z",
      status: "refused",
    });
    expect(isActiveForRegulation(refused, now)).toBe(false);
  });

  it("allows re-accept of refused before RDV", () => {
    const refused = mission({
      rdv_time: "2026-03-15T14:00:00.000Z",
      status: "refused",
      accepted_bibulance: false,
    });
    const pastRefused = mission({
      rdv_time: "2026-03-15T10:00:00.000Z",
      status: "refused",
      accepted_bibulance: false,
    });
    expect(canReacceptRefusedMission(refused, now)).toBe(true);
    expect(canReacceptRefusedMission(pastRefused, now)).toBe(false);
  });
});

describe("computeMissionKpis", () => {
  it("ignores past-RDV missions for today’s KPIs", () => {
    const day = toDateKey("2026-03-15T10:00:00.000Z");
    const now = Date.parse("2026-03-15T12:00:00.000Z");
    const missions = [
      mission({
        id: "past",
        rdv_time: "2026-03-15T09:00:00.000Z",
        status: "incoming",
      }),
      mission({
        id: "future",
        rdv_time: "2026-03-15T14:00:00.000Z",
        status: "incoming",
      }),
    ];
    const kpis = computeMissionKpis(missions, day, now);
    expect(kpis.ofDay).toBe(1);
    expect(kpis.incoming).toBe(1);
  });
});
