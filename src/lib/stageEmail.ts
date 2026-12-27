// Used by api/stage-email.ts, which runs on Vercel. Relative imports there need the .js ending.
import { stageAbout, type OfferType, type Stage } from "./stages.js";

const SITE = "https://academy.ateidevops.co.ke";

/** The answer of admin_entry_stage_email(). */
export interface StageEmail {
  to: string;
  name: string;
  stage: Stage;
  offer_type: OfferType | null;
  note: string | null;
  version: number;
  reply_to: string | null;
}

const TITLES: Record<Stage, { subject: string; heading: string }> = {
  approved: { subject: "Your certifications are approved", heading: "You're Atei Devops Ready." },
  interview: { subject: "Your Atei Devops interview", heading: "Next up: your interview." },
  test: { subject: "Your Atei Devops test task", heading: "Next up: a small test task." },
  offer: { subject: "Your offer from Atei Devops", heading: "We'd like you to join us." },
  joined: { subject: "Welcome to Atei Devops", heading: "Welcome to the team." },
  closed: { subject: "Your application to Atei Devops", heading: "About your application." },
};

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildStageEmail({ name, stage, offer_type, note, reply_to }: StageEmail): { subject: string; text: string; html: string } {
  const { subject, heading } = TITLES[stage];
  const about = stageAbout(stage, offer_type);
  const contact = reply_to ? "Questions? Reply to this email." : "";
  const text = [`Hi ${name},`, about, note && `Message from the team:\n${note}`, `See your application: ${SITE}/app`, contact, "Atei Devops Academy"].filter(Boolean).join("\n\n");
  const html = `<!doctype html>
<html lang="en"><body style="margin:0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F4FF;font-family:'DM Sans',Arial,sans-serif;color:#1B1340">
  <tr>
    <td align="center" style="padding:32px 12px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:2px solid #1B1340;border-right-width:7px;border-bottom-width:7px;border-radius:24px;border-collapse:separate;overflow:hidden">
        <tr>
          <td style="padding:28px 28px 32px;background:#4B2BFF;border-bottom:2px solid #1B1340;color:#ffffff">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="width:40px;height:40px;background:#ffffff;border:2px solid #1B1340;border-radius:12px;text-align:center;vertical-align:middle">
                  <img src="${SITE}/favicon.png" width="28" height="28" alt="" style="display:inline-block;vertical-align:middle">
                </td>
                <td style="padding-left:12px;font-size:16px;font-weight:800;color:#ffffff">Atei Devops Academy</td>
              </tr>
            </table>
            <h1 style="margin:28px 0 0;font-size:34px;line-height:1.08;font-weight:800;letter-spacing:-1px;color:#ffffff">${heading}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;font-size:16px;line-height:1.6;color:#1B1340">
            <p style="margin:0 0 16px">Hi ${escape(name)},</p>
            <p style="margin:0 0 24px">${escape(about)}</p>
            ${note ? `<p style="margin:0 0 6px;font-size:14px;font-weight:700">Message from the team</p>
            <p style="margin:0 0 24px;padding:16px;background:#F5F4FF;border-radius:14px;overflow-wrap:anywhere">${escape(note).replace(/\r?\n/g, "<br>")}</p>` : ""}
            <a href="${SITE}/app" style="display:inline-block;padding:12px 22px;background:#1B1340;border-radius:999px;font-weight:700;color:#ffffff;text-decoration:none">See your application</a>
            ${contact ? `<p style="margin:24px 0 0;font-size:14px;color:#5B5577">${contact}</p>` : ""}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body></html>`;
  return { subject, text, html };
}
