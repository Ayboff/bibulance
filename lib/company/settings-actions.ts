"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { canAdminCompany } from "@/lib/auth/rbac";
import { requireStaffSession } from "@/lib/auth/session";
import {
  appendAuditLog,
  mergeCompanySettings,
  parseCompanySettings,
  type CompanySettings,
} from "@/lib/company/settings";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

export type SettingsActionState = {
  error?: string;
  success?: string;
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function formBool(formData: FormData, key: string) {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

async function loadCompanyForAdmin(companyId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("companies")
    .select("id, name, slug, siret, settings, is_active")
    .eq("id", companyId)
    .single();
  if (error || !data) throw new Error(error?.message ?? "Société introuvable");
  return data;
}

async function saveCompanySettings(input: {
  companyId: string;
  userId: string;
  actorLabel: string | null;
  patch: Partial<CompanySettings>;
  action: string;
  summary: string;
  companyFields?: {
    name?: string;
    slug?: string;
    siret?: string | null;
    is_active?: boolean;
  };
}) {
  const supabase = await createClient();
  const current = await loadCompanyForAdmin(input.companyId);
  const currentSettings = parseCompanySettings(current.settings);
  let next = mergeCompanySettings(currentSettings, input.patch);
  next = appendAuditLog(next, {
    actor_id: input.userId,
    actor_label: input.actorLabel,
    action: input.action,
    summary: input.summary,
  });

  const { error } = await supabase
    .from("companies")
    .update({
      settings: next as Json,
      ...(input.companyFields?.name !== undefined
        ? { name: input.companyFields.name }
        : {}),
      ...(input.companyFields?.slug !== undefined
        ? { slug: input.companyFields.slug }
        : {}),
      ...(input.companyFields?.siret !== undefined
        ? { siret: input.companyFields.siret }
        : {}),
      ...(input.companyFields?.is_active !== undefined
        ? { is_active: input.companyFields.is_active }
        : {}),
    })
    .eq("id", input.companyId);

  if (error) throw new Error(error.message);
}

async function requireAdmin() {
  const session = await requireStaffSession();
  if (!canAdminCompany(session.activeRole) || !session.activeCompanyId) {
    throw new Error("Réservé aux administrateurs de la société.");
  }
  return session;
}

async function actorLabel(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", userId)
    .maybeSingle();
  return data?.full_name?.trim() || data?.email?.trim() || null;
}

function revalidateSettings() {
  revalidatePath("/pro/settings");
  revalidatePath("/pro/settings", "layout");
}

export async function updateOrganisationAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  try {
    const session = await requireAdmin();
    const name = formString(formData, "name");
    const slug = formString(formData, "slug").toLowerCase();
    const siret = formString(formData, "siret") || null;
    const address = formString(formData, "address");
    const phone = formString(formData, "phone");
    const email = formString(formData, "email");
    const logo_url = formString(formData, "logo_url");
    const pecRaw = formString(formData, "pec_default_offset_minutes");
    const pec = pecRaw === "" ? 45 : Number(pecRaw);

    if (name.length < 2) return { error: "Nom de société requis." };
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return { error: "Slug invalide (ex: ambulance-dupont)." };
    }
    if (!Number.isFinite(pec) || pec < 0 || pec > 240) {
      return { error: "Décalage PEC invalide (0–240 min)." };
    }
    if (email && !z.string().email().safeParse(email).success) {
      return { error: "Email société invalide." };
    }
    if (logo_url && !z.string().url().safeParse(logo_url).success) {
      return { error: "URL du logo invalide." };
    }

    await saveCompanySettings({
      companyId: session.activeCompanyId!,
      userId: session.userId,
      actorLabel: await actorLabel(session.userId),
      patch: {
        address,
        phone,
        email,
        logo_url,
        pec_default_offset_minutes: Math.round(pec),
      },
      companyFields: { name, slug, siret },
      action: "organisation.update",
      summary: `Fiche société mise à jour (${name})`,
    });

    revalidateSettings();
    return { success: "Organisation enregistrée." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function updatePartnersAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  try {
    const session = await requireAdmin();
    await saveCompanySettings({
      companyId: session.activeCompanyId!,
      userId: session.userId,
      actorLabel: await actorLabel(session.userId),
      patch: {
        accept_online_booking: formBool(formData, "accept_online_booking"),
        partner_pool_opt_in: formBool(formData, "partner_pool_opt_in"),
      },
      action: "partenaires.update",
      summary: "Préférences réseau partenaires mises à jour",
    });
    revalidateSettings();
    return { success: "Préférences partenaires enregistrées." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function updateZonesAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  try {
    const session = await requireAdmin();
    const { splitListInput } = await import("@/lib/company/settings");
    await saveCompanySettings({
      companyId: session.activeCompanyId!,
      userId: session.userId,
      actorLabel: await actorLabel(session.userId),
      patch: {
        intervention_zones: {
          departments: splitListInput(formString(formData, "departments")),
          cities: splitListInput(formString(formData, "cities")),
          postal_codes: splitListInput(formString(formData, "postal_codes")),
        },
      },
      action: "zones.update",
      summary: "Zones d’intervention mises à jour",
    });
    revalidateSettings();
    return { success: "Zones d’intervention enregistrées." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function updateTransportsAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  try {
    const session = await requireAdmin();
    const enabled = (["VSL", "TPMR", "AMB"] as const).filter((t) =>
      formBool(formData, `transport_${t}`),
    );
    if (enabled.length === 0) {
      return { error: "Conservez au moins un type de transport." };
    }
    await saveCompanySettings({
      companyId: session.activeCompanyId!,
      userId: session.userId,
      actorLabel: await actorLabel(session.userId),
      patch: { enabled_transport_types: [...enabled] },
      action: "transports.update",
      summary: `Types de transport : ${enabled.join(", ")}`,
    });
    revalidateSettings();
    return { success: "Types de transport enregistrés." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function updateVehicleMeansAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  try {
    const session = await requireAdmin();
    const types = ["VSL", "TPMR", "AMB"] as const;
    const vehicle_means: CompanySettings["vehicle_means"] = {};
    const { splitListInput } = await import("@/lib/company/settings");

    for (const type of types) {
      vehicle_means[type] = {
        enabled: formBool(formData, `${type}_enabled`),
        declared_available: formBool(formData, `${type}_available`),
        capacity_note: formString(formData, `${type}_capacity`),
        equipment: splitListInput(formString(formData, `${type}_equipment`)),
      };
    }

    await saveCompanySettings({
      companyId: session.activeCompanyId!,
      userId: session.userId,
      actorLabel: await actorLabel(session.userId),
      patch: { vehicle_means },
      action: "vehicules.means",
      summary: "Moyens / équipements déclarés mis à jour",
    });
    revalidateSettings();
    return { success: "Moyens et équipements enregistrés." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function updateBookingFormAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  try {
    const session = await requireAdmin();
    const { BOOKING_FORM_FIELD_IDS, DEFAULT_BOOKING_FORM } = await import(
      "@/lib/company/settings"
    );
    const booking_form: CompanySettings["booking_form"] = {};
    for (const id of BOOKING_FORM_FIELD_IDS) {
      const label =
        formString(formData, `${id}_label`) || DEFAULT_BOOKING_FORM[id].label;
      booking_form[id] = {
        visible: formBool(formData, `${id}_visible`),
        required: formBool(formData, `${id}_required`),
        label,
      };
    }
    await saveCompanySettings({
      companyId: session.activeCompanyId!,
      userId: session.userId,
      actorLabel: await actorLabel(session.userId),
      patch: { booking_form },
      action: "formulaire.update",
      summary: "Formulaire de commande mis à jour",
    });
    revalidateSettings();
    return { success: "Formulaire de commande enregistré." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function updateNotificationsAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  try {
    const session = await requireAdmin();
    await saveCompanySettings({
      companyId: session.activeCompanyId!,
      userId: session.userId,
      actorLabel: await actorLabel(session.userId),
      patch: {
        notifications: {
          new_request: formBool(formData, "new_request"),
          modification: formBool(formData, "modification"),
          cancellation: formBool(formData, "cancellation"),
          status_change: formBool(formData, "status_change"),
        },
      },
      action: "notifications.update",
      summary: "Préférences de notification mises à jour",
    });
    revalidateSettings();
    return { success: "Notifications enregistrées." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Erreur" };
  }
}
