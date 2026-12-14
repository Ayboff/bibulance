import { ApiError, jsonError, jsonOk } from "@/lib/api/http";
import { requireSession, requireStaffSession } from "@/lib/auth/session";
import { updateMissionSchema } from "@/lib/missions/schema";
import { getMission, updateMission } from "@/lib/missions/service";
import { redactMissionPiiForStaff } from "@/lib/privacy/mission-pii";
import { createClient } from "@/lib/supabase/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const supabase = await createClient();
    const mission = await getMission(supabase, id);
    // Patient créateur : PII OK. Staff société : PII seulement après acceptation.
    const missionOut =
      mission.created_by === session.userId
        ? mission
        : redactMissionPiiForStaff(mission);
    return jsonOk({
      ok: true,
      mission: missionOut,
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const session = await requireStaffSession();
    const { id } = await params;
    const body = await request.json();
    const parsed = updateMissionSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(
        new ApiError(400, parsed.error.issues[0]?.message ?? "Payload invalide"),
      );
    }

    const supabase = await createClient();
    const mission = await updateMission(supabase, session, id, parsed.data);
    return jsonOk({ ok: true, mission: redactMissionPiiForStaff(mission) });
  } catch (error) {
    return jsonError(error);
  }
}
