import { Link } from "react-router-dom";
import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL } from "@/lib/contact";

const email = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

// When you change something here, set LEGAL_VERSION in src/lib/legal.ts.
const SECTIONS: LegalSection[] = [
  {
    id: "agreement",
    title: "Our agreement",
    body: (
      <>
        <p>Atei Devops Academy is run by Atei Devops in Nairobi, Kenya. In these terms, "we" means Atei Devops and "you" means the person using the academy.</p>
        <p>By creating an account or using the academy, you agree to these terms. If you don't agree, please don't use it. Our <Link to="/privacy">privacy policy</Link> explains how we handle your data.</p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <ul>
        <li>Give your real name and an email address that belongs to you.</li>
        <li>Keep your password to yourself, and don't share your account. Tell us quickly if you think someone else is using it.</li>
        <li>If you're under 18, you need a parent or guardian who agrees to these terms for you.</li>
      </ul>
    ),
  },
  {
    id: "price",
    title: "What it costs",
    body: (
      <>
        <p>A free account opens the courses. Prices for anything paid are shown on our website in Kenyan shillings.</p>
        <p>The website doesn't take payments today. Before you pay for anything, we'll tell you in writing what you get, what it costs, how to pay and when you can have your money back. We won't charge you for something you didn't agree to buy.</p>
      </>
    ),
  },
  {
    id: "content",
    title: "Our lessons",
    body: (
      <>
        <p>The lessons, videos, quizzes, designs and the academy's name and logo belong to us or to the people who let us use them. You may use them for your own learning, and use what you learn in your work.</p>
        <p>Please don't copy, sell or publish the lessons, or use them to teach a course of your own, unless we agree in writing. Brands in our examples belong to their owners. Naming them doesn't mean they work with us.</p>
      </>
    ),
  },
  {
    id: "work",
    title: "Your work",
    body: (
      <>
        <p>What you make stays yours. You let us store it, review it and show it back to you, so the academy can work. We show it to others only when you turn on your public page and pick it, or when you agree in another way.</p>
        <p>Send in only work that you made and are allowed to share. Leave out other people's private information.</p>
      </>
    ),
  },
  {
    id: "rules",
    title: "What isn't allowed",
    body: (
      <ul>
        <li>cheating, such as sending in someone else's work as yours or making a fake certificate</li>
        <li>pretending to be someone else</li>
        <li>sending in anything illegal, hateful or harmful</li>
        <li>trying to open other people's accounts, or to break, overload or copy the website</li>
        <li>using the academy to send spam or to cheat people</li>
      </ul>
    ),
  },
  {
    id: "certificates",
    title: "Certificates",
    body: (
      <>
        <p>You get a certificate when you finish everything a course asks for. The 12-week program also needs every project to be approved by us. Anyone with a certificate's link or number can check it.</p>
        <p>Our certificates show what you finished at this academy. They aren't a university degree or a government qualification, and we can't promise you a job, clients or income. We can withdraw a certificate that was given by mistake or earned by cheating.</p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI tools",
    body: <p>The AI coach and the AI tools in the career kit can be wrong. Check what they say before you rely on it, above all when it involves money. Don't give them private information.</p>,
  },
  {
    id: "links",
    title: "Other websites",
    body: <p>Some lessons link to websites and certifications run by other companies. They have their own terms and prices, and we aren't responsible for them.</p>,
  },
  {
    id: "changes",
    title: "Changes to the academy and these terms",
    body: (
      <>
        <p>We add, change and sometimes remove lessons and tools. We work to keep the academy open and your progress safe, but we can't promise that it's always available or free of mistakes.</p>
        <p>When we change these terms, we change the date at the top. If a change matters to you, we'll tell you by email or on the website before it starts. If you keep using the academy after that, you accept the new terms.</p>
      </>
    ),
  },
  {
    id: "ending",
    title: "Ending your account",
    body: (
      <>
        <p>You can stop at any time. You can delete your account at the bottom of your profile, or write to {email} from the address on your account and we'll do it.</p>
        <p>We can suspend or close an account that breaks these terms. Unless it's urgent, we'll tell you why first and give you a chance to answer.</p>
      </>
    ),
  },
  {
    id: "responsibility",
    title: "What we're responsible for",
    body: (
      <>
        <p>The academy teaches general skills. It isn't financial, legal or business advice for your situation, so decisions such as how much to spend on ads are yours.</p>
        <p>As far as the law allows, we aren't responsible for lost profits or for indirect losses that come from using the academy. If we do owe you something, it's at most what you paid us in the 12 months before. Nothing here takes away rights that the law gives you as a consumer, or our responsibility for fraud or serious carelessness.</p>
      </>
    ),
  },
  {
    id: "law",
    title: "Law and disagreements",
    body: <p>Kenyan law applies to these terms. If something goes wrong, please talk to us first so we can try to fix it. If we can't agree, the courts of Kenya decide.</p>,
  },
  {
    id: "contact",
    title: "Contact",
    body: <p>Write to {email}, or call or WhatsApp <a href={WHATSAPP_URL}>{CONTACT_PHONE}</a>.</p>,
  },
];

export default function Terms() {
  return (
    <LegalPage
      title="Terms of service"
      summary={[
        "A free account opens the courses. We never charge you for something you didn't agree to buy.",
        "What you make stays yours. Our lessons stay ours, and are for your own learning.",
        "Do your own work, be honest, and don't harm others or the website.",
        "Certificates show what you finished here. They don't promise a job.",
      ]}
      sections={SECTIONS}
      other={{ to: "/privacy", label: "privacy policy" }}
    />
  );
}
