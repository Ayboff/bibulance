import { addDays, format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

import { parisDateKey } from "@/lib/missions/timezone";
import type { Mission } from "@/types/database";

/** Calendar day key (YYYY-MM-DD) in Europe/Paris for mission timestamps. */
export function toDateKey(value: string): string {
  try {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return parisDateKey(d);
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
    const parsed = parseISO(value);
    if (Number.isNaN(parsed.getTime())) return value.slice(0, 10);
    return parisDateKey(parsed);
  } catch {
    return value.slice(0, 10);
  }
}

export function todayKey(timeZone = "Europe/Paris"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function shiftDateKey(dateKey: string, days: number): string {
  const d = parseISO(`${dateKey}T12:00:00`);
  return format(addDays(d, days), "yyyy-MM-dd");
}

export function formatDateKeyLong(dateKey: string): string {
  try {
    return format(parseISO(`${dateKey}T12:00:00`), "EEEE d MMMM yyyy", {
      locale: fr,
    });
  } catch {
    return dateKey;
  }
}

export function isConfirmedMission(m: Mission): boolean {
  return m.accepted_bibulance && m.platform_confirmation;
}

/** True when the mission RDV instant is strictly before `nowMs`. */
export function isRdvPassed(
  rdvTime: string | null | undefined,
  nowMs = Date.now(),
): boolean {
  if (!rdvTime) return false;
  const t = Date.parse(rdvTime);
  if (Number.isNaN(t)) return false;
  return t < nowMs;
}

/**
 * Still actionable on the regulator “À réguler” board.
 * - Refusée / annulée / terminée → historique immédiatement
 * - RDV passé → historique, sauf `in_progress` (course en cours)
 */
export function isActiveForRegulation(
  mission: Pick<Mission, "rdv_time" | "status">,
  nowMs = Date.now(),
): boolean {
  if (
    mission.status === "refused" ||
    mission.status === "cancelled" ||
    mission.status === "done"
  ) {
    return false;
  }
  if (mission.status === "in_progress") return true;
  return !isRdvPassed(mission.rdv_time, nowMs);
}

/**
 * Refusée par erreur : encore ré-acceptable tant que le RDV n’est pas passé
 * et que la demande n’a pas été expirée automatiquement.
 */
export function canReacceptRefusedMission(
  mission: Pick<
    Mission,
    "status" | "rdv_time" | "accepted_bibulance" | "external_payload"
  >,
  nowMs = Date.now(),
): boolean {
  if (mission.status !== "refused") return false;
  if (mission.accepted_bibulance) return false;
  if (isRdvPassed(mission.rdv_time, nowMs)) return false;
  const payload = mission.external_payload;
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    if ((payload as Record<string, unknown>).expired_unaccepted === true) {
      return false;
    }
  }
  return true;
}

export function computeMissionKpis(
  missions: Mission[],
  dateKey: string,
  nowMs = Date.now(),
) {
  const ofDay = missions
    .filter((m) => toDateKey(m.rdv_time) === dateKey)
    .filter((m) => isActiveForRegulation(m, nowMs));
  return {
    ofDay: ofDay.length,
    incoming: ofDay.filter((m) => !m.accepted_bibulance && m.status !== "refused")
      .length,
    pendingPlatform: ofDay.filter(
      (m) => m.accepted_bibulance && !m.platform_confirmation,
    ).length,
    confirmed: ofDay.filter(isConfirmedMission).length,
    bibulanceWeb: ofDay.filter((m) => m.source_platform === "bibulance_web")
      .length,
    assigned: ofDay.filter((m) => !!m.assigned_vehicle_id).length,
  };
}
