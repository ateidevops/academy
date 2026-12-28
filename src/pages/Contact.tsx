import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { joinLink } from "@/lib/joinLink";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { useToast } from "@/hooks/use-toast";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL } from "@/lib/contact";

const CHANNELS = [
  { icon: Mail, title: "Email", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, note: "Best for course and curriculum questions" },
  { icon: Phone, title: "Phone / WhatsApp", value: CONTACT_PHONE, href: WHATSAPP_URL, note: "Weekdays, 9am – 5pm EAT" },
  { icon: MapPin, title: "Location", value: "Nairobi, Kenya", note: "Cohorts run online; meetups announced to members" },
  { icon: Clock, title: "Response time", value: "Within 1 business day", note: "Cohort members get priority support" },
];

const TOPICS = ["Course question", "Cohort enrolment", "Corporate training", "Teaching with us", "Partnerships", "Something else"];

export default function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", topic: TOPICS[0], message: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    // The visitor's own email app sends the message, so the form keeps its text in case no app opens.
    const body = `${form.message}\n\n${form.name}\n${form.email}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(form.topic)}&body=${encodeURIComponent(body)}`;
    toast({
      title: "Finish in your email app",
      description: `Your message is ready there. Press send to reach us. If nothing opened, write to ${CONTACT_EMAIL}.`,
    });
  };

  const input =
    "w-full bg-secondary border border-border rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-primary transition-colors";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <span className="inline-block text-xs tracking-widest uppercase text-primary mb-4">Contact</span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold leading-tight">
            Talk to the <span className="text-gradient-gold">academy team</span>
          </h1>
          <p className="mt-5 text-muted-foreground text-sm sm:text-base leading-relaxed">
            Questions about a module, the cohort, or corporate training for your team — send a message and we'll get
            back to you.
          </p>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map((c) => (
            <div key={c.title} className="bg-card border border-border rounded-xl p-5">
              <c.icon className="w-5 h-5 text-primary" />
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mt-3">{c.title}</p>
              <p className="font-medium text-sm mt-1 break-words">
                {c.href ? (
                  <a href={c.href} className="underline underline-offset-4 transition-colors hover:text-primary">{c.value}</a>
                ) : (
                  c.value
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{c.note}</p>
            </div>
          ))}
        </section>

        <section className="border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
            <h2 className="text-2xl font-display font-bold text-center">Send a message</h2>
            <form onSubmit={submit} className="mt-8 bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground">Your name</label>
                  <input
                    required
                    className={input + " mt-1.5"}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Jane Mwangi"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Email</label>
                  <input
                    required
                    type="email"
                    className={input + " mt-1.5"}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Topic</label>
                <select
                  className={input + " mt-1.5"}
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                >
                  {TOPICS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Message</label>
                <textarea
                  required
                  rows={5}
                  className={input + " mt-1.5 resize-none"}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us what you're looking for…"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg gradient-gold text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              >
                Send message <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>

        <section className="border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2 className="text-2xl font-display font-bold">Rather just start learning?</h2>
            <p className="text-sm text-muted-foreground mt-3">The free tier gives you the full dashboard and core modules.</p>
            <Link
              to={joinLink()}
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-primary text-primary font-medium hover:bg-primary/10 transition-colors"
            >
              Create a free account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
