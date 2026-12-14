import { describe, expect, it } from "vitest";

import {
  canStaffSeeMissionPii,
  redactMissionPiiForStaff,
} from "@/lib/privacy/mission-pii";
import type { Mission } from "@/types/database";

function baseMission(over: Partial<Mission> = {}): Mission {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    company_id: "00000000-0000-4000-8000-000000000002",
    source_platform: "bibulance_web",
    source_mission_id: "web-1",
    status: "incoming",
    rdv_time: "2099-01-01T10:00:00.000Z",
    pec_estimated_time: "2099-01-01T09:15:00.000Z",
    accepted_bibulance: false,
    platform_confirmation: false,
    is_locked: false,
    patient_first_name: "Ada",
    patient_last_name: "Lovelace",
    external_payload: {
      phone: "0612345678",
      phone_digits: "0612345678",
      patient_social_security: "plain:MTg1MDE3NTExNjAwMTIz",
      patient_birthdate: "1950-01-01",
      relative_phone: "0699887766",
      dispatch_mode: "partners",
    },
    specialties: {},
    created_at: "2099-01-01T08:00:00.000Z",
    updated_at: "2099-01-01T08:00:00.000Z",
    deleted_at: null,
    ...over,
  } as Mission;
}

describe("mission PII gate", () => {
  it("hides PII until the company accepted the mission", () => {
    expect(canStaffSeeMissionPii(baseMission())).toBe(false);
    const redacted = redactMissionPiiForStaff(baseMission());
    const p = redacted.external_payload as Record<string, unknown>;
    expect(p.phone).toBeUndefined();
    expect(p.phone_digits).toBeUndefined();
    expect(p.patient_social_security).toBeUndefined();
    expect(p.patient_birthdate).toBeUndefined();
    expect(p.relative_phone).toBeUndefined();
    expect(p.pii_redacted_until_accept).toBe(true);
    expect(redacted.patient_last_name).toBe("Lovelace");
  });

  it("keeps PII after acceptance", () => {
    const accepted = baseMission({ accepted_bibulance: true });
    expect(canStaffSeeMissionPii(accepted)).toBe(true);
    const out = redactMissionPiiForStaff(accepted);
    const p = out.external_payload as Record<string, unknown>;
    expect(p.phone).toBe("0612345678");
    expect(p.patient_social_security).toBeTruthy();
  });
});
