import { describe, expect, it } from "vitest";

import { buildCompanyInviteEmail } from "@/lib/email/templates/company-invite";

describe("buildCompanyInviteEmail", () => {
  it("includes company, role, invite link and branding", () => {
    const content = buildCompanyInviteEmail({
      appOrigin: "https://bibulance.vercel.app",
      inviteUrl:
        "https://bibulance.vercel.app/pro/invite?token=abc-123",
      companyName: "Ambulances Dupont",
      roleLabel: "Régulateur",
      inviteeEmail: "collab@example.fr",
      inviterName: "Alice Martin",
    });

    expect(content.subject).toContain("Ambulances Dupont");
    expect(content.html).toContain("logo-bibulance.png");
    expect(content.html).toContain("Ambulances Dupont");
    expect(content.html).toContain("Régulateur");
    expect(content.html).toContain("collab@example.fr");
    expect(content.html).toContain(
      "https://bibulance.vercel.app/pro/invite?token=abc-123",
    );
    expect(content.html).toContain("Alice Martin");
    expect(content.text).toContain(
      "https://bibulance.vercel.app/pro/invite?token=abc-123",
    );
  });
});
