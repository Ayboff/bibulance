import { escapeHtml } from "@/lib/email/escape-html";

export type CompanyInviteEmailContent = {
  subject: string;
  html: string;
  text: string;
};

export type InviteRoleLabel = "Administrateur" | "Régulateur" | "Chauffeur";

type Params = {
  appOrigin: string;
  inviteUrl: string;
  companyName: string;
  roleLabel: InviteRoleLabel;
  inviteeEmail: string;
  inviterName?: string | null;
};

export function buildCompanyInviteEmail(
  params: Params,
): CompanyInviteEmailContent {
  const {
    appOrigin,
    inviteUrl,
    companyName,
    roleLabel,
    inviteeEmail,
    inviterName,
  } = params;
  const logoUrl = `${appOrigin}/logo-bibulance.png`;
  const registerUrl = `${appOrigin}/register?intent=company`;
  const who =
    inviterName?.trim() ||
    "Un administrateur de votre société d’ambulances";
  const subject = `${companyName} vous invite sur Bibulance`;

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
                      Invitation équipe
                    </p>
                    <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.25;font-weight:700;color:#1a2332;">
                      Rejoindre ${escapeHtml(companyName)}
                    </h1>
                    <p style="margin:0 0 18px 0;font-size:16px;line-height:1.55;color:#5f6b7a;">
                      Bonjour,
                    </p>
                    <p style="margin:0 0 22px 0;font-size:16px;line-height:1.6;color:#1a2332;">
                      ${escapeHtml(who)} vous invite à rejoindre
                      <strong style="font-weight:700;">${escapeHtml(companyName)}</strong>
                      sur Bibulance en tant que
                      <strong style="font-weight:700;">${escapeHtml(roleLabel)}</strong>.
                      Cette invitation est destinée à
                      <strong style="font-weight:700;">${escapeHtml(inviteeEmail)}</strong>.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 28px 8px 28px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#e8f3f6;border-radius:12px;">
                      <tr>
                        <td style="padding:18px 16px;font-size:15px;line-height:1.55;color:#1a2332;">
                          Connectez-vous avec cette adresse email (créez un compte société si besoin), puis acceptez l’invitation.
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:28px 28px 12px 28px;" align="left">
                    <a href="${escapeHtml(inviteUrl)}" style="display:inline-block;background:#3d8fa3;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:14px 22px;border-radius:12px;">
                      Accepter l’invitation
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 28px 32px 28px;">
                    <p style="margin:0 0 12px 0;font-size:13px;line-height:1.5;color:#5f6b7a;">
                      Si le bouton ne fonctionne pas, ouvrez&nbsp;:<br />
                      <a href="${escapeHtml(inviteUrl)}" style="color:#3d8fa3;word-break:break-all;">${escapeHtml(inviteUrl)}</a>
                    </p>
                    <p style="margin:0;font-size:13px;line-height:1.5;color:#5f6b7a;">
                      Pas encore de compte&nbsp;?
                      <a href="${escapeHtml(registerUrl)}" style="color:#3d8fa3;">Créez-en un avec la même adresse</a>,
                      puis revenez sur le lien d’invitation.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 8px 0 8px;text-align:left;">
              <p style="margin:0;font-size:12px;line-height:1.5;color:#5f6b7a;">
                Vous recevez cet email car une invitation Bibulance a été créée pour cette adresse.
                Si vous n’attendiez pas cette invitation, ignorez ce message.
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
    `${who} vous invite à rejoindre ${companyName} sur Bibulance en tant que ${roleLabel}.`,
    `Invitation destinée à : ${inviteeEmail}`,
    "",
    "Connectez-vous avec cette adresse (créez un compte société si besoin), puis acceptez l’invitation :",
    inviteUrl,
    "",
    `Créer un compte : ${registerUrl}`,
    "",
    "— L’équipe Bibulance",
  ].join("\n");

  return { subject, html, text };
}
