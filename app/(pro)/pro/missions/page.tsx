import { redirect } from "next/navigation";

import { ProMissionsBoard } from "@/components/missions/pro-missions-board";
import { getSessionContext } from "@/lib/auth/session";
import { expireUnacceptedPastMissions } from "@/lib/missions/expire-unaccepted";
import { listCompanyVehicles, listMissions } from "@/lib/missions/service";
import { createClient } from "@/lib/supabase/server";

export default async function ProMissionsPage() {
  const session = await getSessionContext();
  if (!session?.isStaff || !session.activeCompanyId) {
    redirect("/pro/onboarding");
  }

  const supabase = await createClient();
  const [rawMissions, vehicles] = await Promise.all([
    listMissions(supabase, session, { scope: "company" }),
    listCompanyVehicles(supabase, session.activeCompanyId),
  ]);
  const missions = await expireUnacceptedPastMissions(rawMissions);

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Missions du jour</h1>
        <p className="text-muted">
          À réguler : RDV à venir. Dès que l’horaire est passé, la mission
          bascule en historique.
        </p>
      </div>
      <ProMissionsBoard
        companyId={session.activeCompanyId}
        initialMissions={missions}
        initialVehicles={vehicles}
      />
    </section>
  );
}
