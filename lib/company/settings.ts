import { z } from "zod";

import type { VehicleType } from "@/types/database";
import { VEHICLE_TYPES } from "@/lib/missions/vehicle-type";

export const BOOKING_FORM_FIELD_IDS = [
  "patient_birthdate",
  "patient_social_security",
  "relative_relation",
  "specialties",
] as const;

export type BookingFormFieldId = (typeof BOOKING_FORM_FIELD_IDS)[number];

const bookingFieldSchema = z.object({
  visible: z.boolean(),
  required: z.boolean(),
  label: z.string().trim().min(1).max(80),
});

const vehicleMeansSchema = z.object({
  enabled: z.boolean(),
  capacity_note: z.string().trim().max(200),
  equipment: z.array(z.string().trim().min(1).max(60)).max(12),
  declared_available: z.boolean(),
});

const auditEntrySchema = z.object({
  at: z.string(),
  actor_id: z.string().uuid().nullable(),
  actor_label: z.string().max(120).nullable(),
  action: z.string().max(80),
  summary: z.string().max(240),
});

export const companySettingsSchema = z.object({
  pec_default_offset_minutes: z.number().int().min(0).max(240).optional(),
  address: z.string().trim().max(300).optional(),
  phone: z.string().trim().max(30).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  logo_url: z.string().trim().url().optional().or(z.literal("")),
  accept_online_booking: z.boolean().optional(),
  partner_pool_opt_in: z.boolean().optional(),
  intervention_zones: z
    .object({
      departments: z.array(z.string().trim().min(1).max(40)).max(40),
      cities: z.array(z.string().trim().min(1).max(80)).max(80),
      postal_codes: z.array(z.string().trim().min(2).max(10)).max(120),
    })
    .optional(),
  enabled_transport_types: z
    .array(z.enum(["VSL", "TPMR", "AMB"]))
    .min(1)
    .max(3)
    .optional(),
  vehicle_means: z
    .partialRecord(z.enum(["VSL", "TPMR", "AMB"]), vehicleMeansSchema)
    .optional(),
  booking_form: z
    .partialRecord(z.enum(BOOKING_FORM_FIELD_IDS), bookingFieldSchema)
    .optional(),
  notifications: z
    .object({
      new_request: z.boolean(),
      modification: z.boolean(),
      cancellation: z.boolean(),
      status_change: z.boolean(),
    })
    .optional(),
  audit_log: z.array(auditEntrySchema).max(50).optional(),
});

export type CompanySettings = z.infer<typeof companySettingsSchema>;
export type CompanyAuditEntry = z.infer<typeof auditEntrySchema>;
export type BookingFormFieldConfig = z.infer<typeof bookingFieldSchema>;
export type VehicleMeansConfig = z.infer<typeof vehicleMeansSchema>;

export const DEFAULT_BOOKING_FORM: Record<
  BookingFormFieldId,
  BookingFormFieldConfig
> = {
  patient_birthdate: {
    visible: true,
    required: false,
    label: "Date de naissance",
  },
  patient_social_security: {
    visible: true,
    required: false,
    label: "N° de sécurité sociale",
  },
  relative_relation: {
    visible: true,
    required: false,
    label: "Lien avec le patient",
  },
  specialties: {
    visible: true,
    required: false,
    label: "Besoins (accompagnant, fauteuil…)",
  },
};

export const DEFAULT_NOTIFICATIONS = {
  new_request: true,
  modification: true,
  cancellation: true,
  status_change: false,
} as const;

export function defaultVehicleMeans(
  type: VehicleType,
): VehicleMeansConfig {
  return {
    enabled: true,
    capacity_note: "",
    equipment: [],
    declared_available: true,
  };
}

export function parseCompanySettings(raw: unknown): CompanySettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const parsed = companySettingsSchema.safeParse(raw);
  return parsed.success ? parsed.data : {};
}

export function mergeCompanySettings(
  current: CompanySettings,
  patch: Partial<CompanySettings>,
): CompanySettings {
  const next: CompanySettings = { ...current, ...patch };
  if (patch.intervention_zones) {
    next.intervention_zones = {
      departments: patch.intervention_zones.departments ?? [],
      cities: patch.intervention_zones.cities ?? [],
      postal_codes: patch.intervention_zones.postal_codes ?? [],
    };
  }
  if (patch.vehicle_means) {
    next.vehicle_means = {
      ...(current.vehicle_means ?? {}),
      ...patch.vehicle_means,
    };
  }
  if (patch.booking_form) {
    next.booking_form = {
      ...resolvedBookingForm(current),
      ...patch.booking_form,
    };
  }
  if (patch.notifications) {
    next.notifications = {
      ...resolvedNotifications(current),
      ...patch.notifications,
    };
  }
  return parseCompanySettings(next);
}

export function resolvedBookingForm(
  settings: CompanySettings,
): Record<BookingFormFieldId, BookingFormFieldConfig> {
  const out = { ...DEFAULT_BOOKING_FORM };
  const raw = settings.booking_form ?? {};
  for (const id of BOOKING_FORM_FIELD_IDS) {
    if (raw[id]) out[id] = { ...DEFAULT_BOOKING_FORM[id], ...raw[id] };
  }
  return out;
}

export function resolvedNotifications(settings: CompanySettings) {
  return { ...DEFAULT_NOTIFICATIONS, ...(settings.notifications ?? {}) };
}

export function resolvedEnabledTransportTypes(
  settings: CompanySettings,
): VehicleType[] {
  const list = settings.enabled_transport_types;
  if (!list || list.length === 0) return [...VEHICLE_TYPES];
  return VEHICLE_TYPES.filter((t) => list.includes(t));
}

export function resolvedVehicleMeans(
  settings: CompanySettings,
): Record<VehicleType, VehicleMeansConfig> {
  const out = {} as Record<VehicleType, VehicleMeansConfig>;
  for (const type of VEHICLE_TYPES) {
    out[type] = {
      ...defaultVehicleMeans(type),
      ...(settings.vehicle_means?.[type] ?? {}),
    };
  }
  return out;
}

export function acceptsOnlineBooking(settings: CompanySettings): boolean {
  return settings.accept_online_booking !== false;
}

export function isInPartnerPool(settings: CompanySettings): boolean {
  return settings.partner_pool_opt_in !== false;
}

export function shouldNotify(
  settings: CompanySettings,
  kind: keyof typeof DEFAULT_NOTIFICATIONS,
): boolean {
  return resolvedNotifications(settings)[kind];
}

export function appendAuditLog(
  settings: CompanySettings,
  entry: Omit<CompanyAuditEntry, "at"> & { at?: string },
): CompanySettings {
  const nextEntry: CompanyAuditEntry = {
    at: entry.at ?? new Date().toISOString(),
    actor_id: entry.actor_id,
    actor_label: entry.actor_label,
    action: entry.action,
    summary: entry.summary,
  };
  const prev = settings.audit_log ?? [];
  return {
    ...settings,
    audit_log: [nextEntry, ...prev].slice(0, 50),
  };
}

export function splitListInput(value: string): string[] {
  return value
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((v, i, arr) => arr.indexOf(v) === i);
}
