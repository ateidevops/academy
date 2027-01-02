import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL } from "@/lib/contact";

const email = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

// Keep this true: when the site starts to collect something new, or uses another company, change it here and set
// LEGAL_VERSION in src/lib/legal.ts.
const SECTIONS: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <>
        <p>Atei Devops Academy is run by Atei Devops in Nairobi, Kenya. We decide how and why your personal data is used, which makes us the data controller under Kenya's Data Protection Act, 2019.</p>
        <p>For anything about your data, write to {email} or call or WhatsApp <a href={WHATSAPP_URL}>{CONTACT_PHONE}</a>.</p>
      </>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <p><strong>When you join:</strong> your name, email address and password, and the date of the terms you agreed to. The password is stored scrambled, so nobody here can read it. If you continue with Google instead, Google gives us your name, email address and a link to your profile picture, and you don't need a password.</p>
        <p><strong>While you learn:</strong></p>
        <ul>
          <li>your progress, answers, quiz scores, study time, plans and notes</li>
          <li>projects you send in, and our feedback on them</li>
          <li>certificates you earn, with the name you choose to put on them</li>
          <li>what you add to your profile, portfolio and CV, such as a headline or your LinkedIn address</li>
          <li>proof of certifications you earned elsewhere, if we ask you for it and you send it in</li>
        </ul>
        <p><strong>If you try a lesson before you join:</strong> your answers stay in your browser until you create an account. We count how many people reach each step with a random number that doesn't say who you are.</p>
        <p><strong>When anyone visits:</strong> we count visits to the home page without recording who visited. The companies that run our website and database keep short technical records, such as IP addresses, to keep them safe and working.</p>
        <p><strong>If you write to us:</strong> your message and contact details.</p>
        <p>You choose what to give us. Without a name, an email address and a way to sign in, we can't open an account for you. Everything else is optional, but some features need it.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "Why we use it",
    body: (
      <>
        <ul>
          <li><strong>To give you the academy you signed up for:</strong> to open your account, save your progress, review your projects and issue your certificates.</li>
          <li><strong>To send you emails:</strong> codes, a welcome, news about your projects, and a reminder when you haven't studied that week. You can turn off the weekly reminder from any of those emails, or in your profile.</li>
          <li><strong>To run and improve the academy:</strong> to see which courses people use, fix problems and stop misuse.</li>
          <li><strong>To follow the law,</strong> when it requires something of us.</li>
        </ul>
        <p>The first is part of our agreement with you. For the others we rely on our legitimate interest in running the academy, on your consent, or on the law. We don't sell your data, we show no ads, and no computer makes decisions about you that have legal or similar effects.</p>
      </>
    ),
  },
  {
    id: "see",
    title: "Who can see it",
    body: (
      <>
        <p><strong>Our team:</strong> the academy's admins can see your name, email address, progress, quiz results, projects and certificates.</p>
        <p><strong>Anyone with a certificate's link or number</strong> can see the name on it, the course and the date. That's how an employer checks that it's real.</p>
        <p><strong>Your public page</strong> is off until you turn it on in your profile. It shows your name, your certificates and the approved projects you pick. It never shows your email address.</p>
        <p><strong>The leaderboard</strong> shows you to other signed-in learners only if you join it. They see your first name, the first letter of your last name, your points, and how many courses and projects you finished. You can leave it at any time, and then you're no longer shown.</p>
        <p><strong>Companies that work for us.</strong> They may use your data only to provide their service:</p>
        <ul>
          <li><strong>Supabase</strong> keeps our database and handles sign-in.</li>
          <li><strong>Google</strong> confirms who you are, only if you choose to continue with Google. It then knows that you signed in here.</li>
          <li><strong>Vercel</strong> runs the website.</li>
          <li><strong>Resend</strong> sends our emails.</li>
          <li><strong>Lovable</strong> and the AI model it uses, from Google, answer what you write to the AI coach and the AI tools in the career kit. Your messages go to them, so leave out anything private.</li>
        </ul>
        <p>We also share data when the law requires it, for example with a court order.</p>
      </>
    ),
  },
  {
    id: "where",
    title: "Where it's kept",
    body: <p>These companies keep data on computers outside Kenya. We use providers that commit to protecting personal data in their terms, and we send them only what their service needs.</p>,
  },
  {
    id: "browser",
    title: "What's saved in your browser",
    body: <p>We save small files in your browser to keep you signed in and to remember your progress and settings. We don't use advertising or tracking cookies. If you clear your browser's data, you're signed out. What you saved to your account stays.</p>,
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <>
        <p>We keep your data while you have an account. You can delete the account yourself at the bottom of your profile, or ask us to do it. What is saved to it goes at the same moment, including your certificates, so their links stop working.</p>
        <p>We also keep private backup copies, in case our database is lost. Your data can stay in an older copy until we delete that copy. Our record of changes that admins made stays too, without your name or email address. We may keep something longer when the law requires it.</p>
      </>
    ),
  },
  {
    id: "safe",
    title: "How we protect it",
    body: (
      <>
        <p>Everything between you and the website is encrypted. Passwords are stored scrambled. Our database lets learners open only their own data, and only the academy's admins can open more. Changes that admins make are recorded.</p>
        <p>No website is completely safe. If your data is ever exposed in a way that could harm you, we'll tell you and the Data Commissioner, as the law requires.</p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>You can ask us to:</p>
        <ul>
          <li>tell you how we use your data</li>
          <li>give you a copy of it</li>
          <li>correct it when it's wrong</li>
          <li>delete it, which you can also do yourself in your profile</li>
          <li>stop using it, or use it less</li>
        </ul>
        <p>You can also take back your consent at any time. Write to {email} from the address on your account. It's free. You'll get a copy of your data within 7 days, and an answer to any other request within 14 days.</p>
        <p>If you aren't happy with our answer, you can complain to the <a href="https://www.odpc.go.ke" target="_blank" rel="noreferrer">Office of the Data Protection Commissioner</a>.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "If you're under 18",
    body: <p>Ask a parent or guardian to agree before you join, and to write to {email} to say so. If we learn that someone under 18 joined without that, we'll delete the account. Parents and guardians can write to us about their child's data at any time.</p>,
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: <p>When we change this policy, we change the date at the top. If a change matters to how we use your data, we'll tell you by email or on the website before it starts.</p>,
  },
];

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      summary={[
        "We collect what we need to run your account, save your progress and issue your certificates.",
        "We don't sell your data, show ads or follow you around the web.",
        "Your public page is off until you turn it on. Certificates can be checked by anyone who has their link.",
        "You can ask for a copy of your data, or ask us to delete it, at any time.",
      ]}
      sections={SECTIONS}
      other={{ to: "/terms", label: "terms of service" }}
    />
  );
}
