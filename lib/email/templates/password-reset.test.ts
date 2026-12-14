import { describe, expect, it } from "vitest";

import { buildPasswordResetEmail } from "@/lib/email/templates/password-reset";

describe("buildPasswordResetEmail", () => {
  it("includes Bibulance branding and reset link", () => {
    const content = buildPasswordResetEmail({
      appOrigin: "https://bibulance.vercel.app",
      resetUrl: "https://example.com/reset-link",
      email: "ada@example.fr",
    });

    expect(content.subject).toMatch(/Bibulance/i);
    expect(content.html).toContain("logo-bibulance.png");
    expect(content.html).toContain("https://example.com/reset-link");
    expect(content.html).toContain("ada@example.fr");
    expect(content.text).toContain("https://example.com/reset-link");
  });
});
