// Used by the functions in api/, which run on Vercel. Relative imports there need the .js ending.
import { CONTACT_EMAIL, CONTACT_PHONE } from "./contact.js";

export const SITE = "https://academy.ateidevops.co.ke";

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

/** One learner in the answer of claim_weekly_reminders(). */
export interface WeeklyReminder {
  id: string;
  to: string;
  name: string;
  stop_token: string;
  weeks_done: number;
  course: { id: string; title: string } | null;
}

/** One person in the answer of claim_confirm_reminders(). */
export interface ConfirmReminder {
  id: string;
  to: string;
  name: string;
}

/** One learner in the answer of claim_new_year_emails(). */
export interface NewYearEmail {
  id: string;
  to: string;
  stop_token: string;
}

const PROGRAM_WEEKS = 12;
const QUESTIONS = `Questions? ${CONTACT_EMAIL} or call / WhatsApp ${CONTACT_PHONE}`;
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const greeting = (name: string, hello = "Hey") => {
  const first = name.trim().split(/\s+/)[0].slice(0, 40);
  return `${hello} ${first || "there"},`;
};

const p = (html: string) => `<p style="margin:0 0 16px">${html}</p>`;
const link = (path: string, label: string) => `<a href="${SITE}${path}" style="color:#4B2BFF">${label}</a>`;
const list = (items: string[]) => `<ul style="margin:0 0 16px;padding-left:28px">${items.map((i) => `<li style="margin:0 0 6px">${i}</li>`).join("")}</ul>`;

/** A plain letter with one button, then the academy's name and the email settings. */
function layout({ preview, body, button, footer }: { preview: string; body: string; button?: { href: string; label: string }; footer: string }) {
  return `<!doctype html>
<html lang="en"><body style="margin:0;background:#ffffff">
<div style="display:none;max-height:0;overflow:hidden">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;font-family:'DM Sans',Arial,sans-serif;color:#1B1340">
  <tr>
    <td align="center" style="padding:32px 20px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
        <tr>
          <td style="font-size:16px;line-height:1.6;color:#1B1340">
            ${body}
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:20px 0 ${button ? 44 : 8}px">
            ${button ? `<a href="${button.href}" style="display:inline-block;padding:13px 28px;background:#4B2BFF;border-radius:8px;font-size:16px;font-weight:700;color:#ffffff;text-decoration:none">${button.label}</a>` : ""}
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:28px 0 0;border-top:1px solid #C9C5DC;font-size:13px;line-height:1.6;color:#5B5577">
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 6px">
              <tr>
                <td style="vertical-align:middle"><img src="${SITE}/favicon.png" width="28" height="28" alt="" style="display:block"></td>
                <td style="padding-left:8px;font-size:18px;font-weight:700;color:#1B1340">Atei Devops Academy</td>
              </tr>
            </table>
            Nairobi, Kenya<br>
            Questions? <a href="mailto:${CONTACT_EMAIL}" style="color:#4B2BFF">${CONTACT_EMAIL}</a> or call / WhatsApp ${CONTACT_PHONE}<br><br>
            ${footer}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body></html>`;
}

export function buildWelcomeEmail(name: string): EmailContent {
  const hello = greeting(name);
  const text = `Welcome to Atei Devops Academy!

${hello}

We're excited that you're learning advertising and marketing, and glad you chose to do it with us.

Your account is open. Come back whenever you have time to learn, or a question about a campaign you're working on.

The academy offers you:
- A 12-week program with lessons, quizzes and a real project every week
- Short courses you can take in any order, from marketing basics to technical SEO
- Certificates for the courses you finish, which anyone can check are genuine
- Planning, portfolio and career tools to track your progress

We encourage you to spend most of your time making real work. The projects are where you learn the most.

So, let's get started!
- See the 12-week program: ${SITE}/program
- Choose a course: ${SITE}/app/courses
- Add your name to your profile, so it's right on your certificates: ${SITE}/app/profile

Warmly,
The Atei Devops Academy team

${QUESTIONS}

Email preferences: ${SITE}/app/profile#emails`;
  const html = layout({
    preview: "Your account is open. Here's where to start.",
    body: `<h1 style="margin:0 0 20px;font-size:26px;line-height:1.25;font-weight:700">Welcome to Atei Devops Academy!</h1>
            ${p(escape(hello))}
            ${p("We're excited that you're learning advertising and marketing, and glad you chose to do it with us.")}
            ${p("Your account is open. Come back whenever you have time to learn, or a question about a campaign you're working on.")}
            ${p("The academy offers you:")}
            ${list([
              "A 12-week program with lessons, quizzes and a real project every week",
              "Short courses you can take in any order, from marketing basics to technical SEO",
              "Certificates for the courses you finish, which anyone can check are genuine",
              "Planning, portfolio and career tools to track your progress",
            ])}
            ${p("We encourage you to spend most of your time making real work. The projects are where you learn the most.")}
            <h2 style="margin:28px 0 14px;font-size:19px;line-height:1.3;font-weight:700">So, let's get started!</h2>
            ${list([
              `See the ${link("/program", "12-week program")}`,
              `Choose a ${link("/app/courses", "course")}`,
              `Add your name to ${link("/app/profile", "your profile")}, so it's right on your certificates`,
            ])}
            ${p("Warmly,<br>The Atei Devops Academy team")}`,
    button: { href: `${SITE}/program`, label: "View the program" },
    footer: link("/app/profile#emails", "Email preferences"),
  });
  return { subject: "Welcome to Atei Devops Academy!", text, html };
}

/** Where the button goes: the course they left unfinished, their program, or the list of courses. */
function nextStep({ course, weeks_done }: WeeklyReminder) {
  if (course) return { about: `Next up: ${course.title}, the course you started last.`, path: `/course/${encodeURIComponent(course.id)}`, label: "Continue my course" };
  if (weeks_done >= PROGRAM_WEEKS) return { about: "You finished the 12-week program. A short course is a good next step.", path: "/app/courses", label: "Choose a course" };
  if (weeks_done > 0) return { about: `You've finished ${weeks_done} of ${PROGRAM_WEEKS} weeks of the program.`, path: "/program", label: "Continue the program" };
  return { about: "Not sure where to begin? Week 1 of the 12-week program is a good place.", path: "/program", label: "Start learning" };
}

export const stopLink = (token: string) => `${SITE}/stop-reminders?t=${token}`;

export function buildWeeklyReminder(learner: WeeklyReminder): EmailContent & { headers: Record<string, string> } {
  const hello = greeting(learner.name);
  const { about, path, label } = nextStep(learner);
  const stop = stopLink(learner.stop_token);
  const lines = [
    "Looks like you haven't studied yet this week.",
    "We encourage every learner to finish at least one lesson a week. It's one of the best ways to stay motivated and see your progress over time.",
    about,
    "Finish a lesson by the end of Sunday to make this week count.",
  ];
  return {
    subject: "[Atei Devops Academy] Reminder to do this week's lesson",
    text: [hello, ...lines, `${label}: ${SITE}${path}`, QUESTIONS, `Email preferences: ${SITE}/app/profile#emails\nStop weekly reminders: ${stop}`].join("\n\n"),
    html: layout({
      preview: "One lesson before Sunday ends keeps you moving.",
      body: [hello, ...lines].map((line) => p(escape(line))).join("\n            "),
      button: { href: `${SITE}${path}`, label },
      footer: `${link("/app/profile#emails", "Email preferences")}<br><br><a href="${stop}" style="font-size:12px;color:#5B5577">Stop weekly reminders</a>`,
    }),
    // Gmail and others show their own "unsubscribe" button, which posts to this address.
    headers: { "List-Unsubscribe": `<${SITE}/api/stop-reminders?t=${learner.stop_token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

/** The same letter for everyone, sent once by api/new-year-email.ts. */
export function buildNewYearEmail(stopToken: string): EmailContent & { headers: Record<string, string> } {
  const stop = stopLink(stopToken);
  const opening = [
    "Hi,",
    "Happy New Year! Thank you for learning with Atei Devops Academy.",
    "A new year is a good time to build a skill you can use. You don't need a big plan. Start with one lesson this week, then do one more.",
    "Here are three easy ways to begin:",
  ];
  const ways = [
    "Open the course you started and finish the next lesson.",
    "Pick a new course from the library if you're ready for something fresh.",
    "On the 12-week program? Submit your next project. We review every project and send you feedback.",
  ];
  const closing = "I'm looking forward to seeing what you create in 2027.";
  return {
    subject: "Happy New Year from Atei Devops Academy",
    text: [
      ...opening,
      ways.map((way, i) => `${i + 1}. ${way}`).join("\n"),
      `Continue learning: ${SITE}`,
      closing,
      "Danmike\nAtei Devops Academy",
      QUESTIONS,
      `Email preferences: ${SITE}/app/profile#emails\nStop weekly reminders: ${stop}`,
    ].join("\n\n"),
    html: layout({
      preview: "Start with one lesson this week, then do one more.",
      body: [
        ...opening.map((line) => p(escape(line))),
        `<ol style="margin:0 0 16px;padding-left:28px">${ways.map((way) => `<li style="margin:0 0 6px">${escape(way)}</li>`).join("")}</ol>`,
        p(link("", "Continue learning")),
        p(escape(closing)),
        p("Danmike<br>Atei Devops Academy"),
      ].join("\n            "),
      footer: `${link("/app/profile#emails", "Email preferences")}<br><br><a href="${stop}" style="font-size:12px;color:#5B5577">Stop weekly reminders</a>`,
    }),
    headers: { "List-Unsubscribe": `<${SITE}/api/stop-reminders?t=${stopToken}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

/** Opens the code page for this address. The part after # stays in the browser, so the address isn't in any server log. */
export const confirmLink = (email: string) => `${SITE}/auth#confirm=${encodeURIComponent(email)}`;

/** For someone who signed up but never typed their code. Codes last a day at most, so by now they need a new one. */
export function buildConfirmReminder(name: string, email: string): EmailContent {
  const hello = greeting(name, "Hi");
  const lines = [
    "You joined Atei Devops Academy, but your email isn't confirmed yet, so your lessons are still closed.",
    "Press the button and we'll email you a new code. Type it in and your account opens. You don't need your password. If the code doesn't arrive, check your spam folder.",
    "If you didn't sign up, ignore this email. We won't remind you again.",
  ];
  return {
    subject: "Your academy account is almost ready",
    text: [hello, ...lines, `Finish joining: ${confirmLink(email)}`, QUESTIONS].join("\n\n"),
    html: layout({
      preview: "Confirm your email to open your lessons.",
      body: [hello, ...lines].map((line) => p(escape(line))).join("\n            "),
      button: { href: escape(confirmLink(email)), label: "Finish joining" },
      footer: "You get this email once, because this address was used to sign up.",
    }),
  };
}

/** For My profile > Delete my account. */
export function buildDeletionCode(name: string, code: string): EmailContent {
  const hello = greeting(name, "Hi");
  const ask = "Enter this code on your profile page to delete your academy account. It works for 15 minutes.";
  const lines = [
    "Your progress, projects and certificates will be deleted too, and nobody can bring them back.",
    "If you didn't ask for this, don't share the code with anyone. Your account stays as it is without it. Change your password if you think someone else is using your account.",
  ];
  return {
    subject: "Your code to delete your academy account",
    text: [hello, ask, code, ...lines, QUESTIONS].join("\n\n"),
    html: layout({
      preview: "Enter it on your profile page within 15 minutes.",
      body: [p(escape(hello)), p(ask), `<p style="margin:0 0 16px;padding:16px;background:#FFE04A;border-radius:12px;text-align:center;font-size:30px;font-weight:700;letter-spacing:8px">${code}</p>`, ...lines.map((line) => p(escape(line)))].join("\n            "),
      footer: "You get this email because someone signed in to your account asked to delete it.",
    }),
  };
}

export function buildAccountDeleted(): EmailContent {
  const lines = [
    "Hi,",
    "Your Atei Devops Academy account is deleted, with your progress, projects and certificates. You won't get any more reminders from us.",
    "Thank you for learning with us. You're welcome back any time with a new account.",
    "If you didn't do this, write to us right away.",
  ];
  return {
    subject: "Your academy account is deleted",
    text: [...lines, QUESTIONS].join("\n\n"),
    html: layout({ preview: "Your progress, projects and certificates are deleted too.", body: lines.map((line) => p(escape(line))).join("\n            "), footer: "This is the last email about this account." }),
  };
}

/** The answer of admin_project_review_email(). */
export interface ReviewEmail {
  to: string;
  name: string;
  week: number;
  approved: boolean;
  feedback: string | null;
  version: number;
  /** How many of the learner's projects are approved, this one included. */
  approved_count: number;
}

export function buildReviewEmail({ name, week, approved, feedback, approved_count }: ReviewEmail): EmailContent {
  const hello = greeting(name);
  const all = approved && approved_count >= PROGRAM_WEEKS;
  const about = approved
    ? `Your week ${week} project is approved. Well done!`
    : `We looked at your week ${week} project. It needs some changes before we can approve it.`;
  const next = all
    ? `All ${PROGRAM_WEEKS} of your projects are approved. Once every lesson and quiz is done too, you can collect your certificate.`
    : approved
      ? `${approved_count} of ${PROGRAM_WEEKS} projects are approved so far. You need all ${PROGRAM_WEEKS} for the certificate.`
      : "Improve your work, then open the project page and send it again. You can do this as many times as you need.";
  const path = all ? "/program#certificate" : approved ? "/program" : `/program/week/${week}#project`;
  const label = all ? "Go to my certificate" : approved ? "Continue the program" : "Open my project";
  return {
    subject: approved ? `Your week ${week} project is approved` : `Feedback on your week ${week} project`,
    text: [hello, about, feedback && `Feedback from the academy:\n${feedback}`, next, `${label}: ${SITE}${path}`, QUESTIONS].filter(Boolean).join("\n\n"),
    html: layout({
      preview: about,
      body: [
        p(escape(hello)),
        p(about),
        feedback && `<p style="margin:0 0 6px;font-weight:700">Feedback from the academy</p>
            <p style="margin:0 0 16px;padding:16px;background:#F5F4FF;border-radius:12px;overflow-wrap:anywhere">${escape(feedback).replace(/\r?\n/g, "<br>")}</p>`,
        p(next),
      ].filter(Boolean).join("\n            "),
      button: { href: `${SITE}${path}`, label },
      footer: "You get this email because you sent in a project.",
    }),
  };
}
