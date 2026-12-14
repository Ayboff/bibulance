import { describe, expect, it } from "vitest";

import {
  acceptsOnlineBooking,
  appendAuditLog,
  mergeCompanySettings,
  parseCompanySettings,
  resolvedEnabledTransportTypes,
  splitListInput,
} from "@/lib/company/settings";

describe("company settings", () => {
  it("parses pec and partner flags with safe defaults", () => {
    const settings = parseCompanySettings({
      pec_default_offset_minutes: 30,
      partner_pool_opt_in: false,
    });
    expect(settings.pec_default_offset_minutes).toBe(30);
    expect(acceptsOnlineBooking(settings)).toBe(true);
    expect(settings.partner_pool_opt_in).toBe(false);
  });

  it("merges transport types and audit log", () => {
    const merged = mergeCompanySettings(
      {},
      { enabled_transport_types: ["VSL", "AMB"] },
    );
    expect(resolvedEnabledTransportTypes(merged)).toEqual(["VSL", "AMB"]);
    const withAudit = appendAuditLog(merged, {
      actor_id: null,
      actor_label: "Ada",
      action: "transports.update",
      summary: "Types mis à jour",
    });
    expect(withAudit.audit_log?.[0]?.summary).toContain("Types");
  });

  it("splits zone lists", () => {
    expect(splitListInput("75, 92\n93")).toEqual(["75", "92", "93"]);
  });
});
