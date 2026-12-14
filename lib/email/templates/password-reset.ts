import { escapeHtml } from "@/lib/email/escape-html";

export type PasswordResetEmailContent = {
  subject: string;
  html: string;
  text: string;
};

type Params = {
  appOrigin: string;
  resetUrl: string;
  email: string;
};

export function buildPasswordResetEmail(
  params: Params,
): PasswordResetEmailContent {
  const { appOrigin, resetUrl, email } = params;
  const logoUrl = `${appOrigin}/logo-bibulance.png`;
  const subject = "Réinitialisez votre mot de passe Bibulance";

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#eef5f7;font-family:'Segoe UI','Helvetica Neue',Arial,sans-serif;color:#1a2332;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:linear-gradient(180deg,#eef5f7 0%,#f6f8f9 55%,#ffffff 100%);padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
          <tr>
            <td style="padding:0 8px 20px 8px;">
              <img src="${logoUrl}" alt="Bibulance" width="180" height="59" style="display:block;width:180px;height:auto;border:0;" />
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;border:1px solid #d9e2e8;border-radius:16px;box-shadow:0 8px 28px -16px rgba(26,35,50,0.16);overflow:hidden;">
              <div style="height:6px;background:linear-gradient(90deg,#3d8fa3 0%,#5fa88a 100%);"></div>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding:32px 28px 8px 28px;">
                    <p style="margin:0 0 8px 0;font-size:13px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#3d8fa3;">
                      Sécurité du compte
                    </p>
                    <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.25;font-weight:700;color:#1a2332;">
                      Réinitialiser votre mot de passe
                    </h1>
                    <p style="margin:0 0 18px 0;font-size:16px;line-height:1.55;color:#5f6b7a;">
                      Bonjour,
                    </p>
                    <p style="margin:0 0 22px 0;font-size:16px;line-height:1.6;color:#1a2332;">
                      Une demande de réinitialisation a été faite pour le compte
                      <strong style="font-weight:700;">${escapeHtml(email)}</strong>.
                      Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 28px 12px 28px;" align="left">
                    <a href="${escapeHtml(resetUrl)}" style="display:inline-block;background:#3d8fa3;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:14px 22px;border-radius:12px;">
                      Choisir un nouveau mot de passe
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 28px 32px 28px;">
                    <p style="margin:0 0 12px 0;font-size:13px;line-height:1.5;color:#5f6b7a;">
                      Si le bouton ne fonctionne pas, ouvrez&nbsp;:<br />
                      <a href="${escapeHtml(resetUrl)}" style="color:#3d8fa3;word-break:break-all;">${escapeHtml(resetUrl)}</a>
                    </p>
                    <p style="margin:0;font-size:13px;line-height:1.5;color:#5f6b7a;">
                      Si vous n’êtes pas à l’origine de cette demande, ignorez cet email — votre mot de passe reste inchangé.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 8px 0 8px;text-align:left;">
              <p style="margin:0;font-size:12px;line-height:1.5;color:#5f6b7a;">
                Cet email a été envoyé par Bibulance. Le lien expire après une courte durée pour votre sécurité.
              </p>
              <p style="margin:12px 0 0 0;font-size:12px;color:#5f6b7a;">
                © ${new Date().getFullYear()} Bibulance
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    subject,
    "",
    "Bonjour,",
    "",
    `Une demande de réinitialisation a été faite pour ${email}.`,
    "",
    `Choisir un nouveau mot de passe : ${resetUrl}`,
    "",
    "Si vous n’êtes pas à l’origine de cette demande, ignorez cet email.",
    "",
    "— L’équipe Bibulance",
  ].join("\n");

  return { subject, html, text };
}
