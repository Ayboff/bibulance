import type { Json, Mission } from "@/types/database";

const PII_PAYLOAD_KEYS = [
  "phone",
  "phone_digits",
  "relative_phone",
  "patient_social_security",
  "patient_birthdate",
] as const;

function asRecord(value: Json | null | undefined): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { ...(value as Record<string, unknown>) };
  }
  return {};
}

/**
 * RGPD : téléphone, NIR, date de naissance… uniquement après acceptation
 * par la société (accepted_bibulance).
 */
export function canStaffSeeMissionPii(
  mission: Pick<Mission, "accepted_bibulance">,
): boolean {
  return mission.accepted_bibulance === true;
}

/** Retire les champs sensibles du payload pour le staff non encore acceptant. */
export function redactMissionPiiForStaff(mission: Mission): Mission {
  if (canStaffSeeMissionPii(mission)) return mission;

  const payload = asRecord(mission.external_payload);
  for (const key of PII_PAYLOAD_KEYS) {
    if (key in payload) delete payload[key];
  }
  payload.pii_redacted_until_accept = true;

  return {
    ...mission,
    external_payload: payload as Json,
  };
}

export function redactMissionsPiiForStaff(missions: Mission[]): Mission[] {
  return missions.map(redactMissionPiiForStaff);
}
