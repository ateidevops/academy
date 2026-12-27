import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useLocalState, ROADMAP_DATA } from "@/lib/store";
import { useCloudState } from "@/hooks/useCloudState";
import type { RoadmapItem, PortfolioEntry } from "@/lib/store";
import type { Certification, Endorsement, PublicProfile } from "@/lib/careerData";
import { DEFAULT_PROFILE } from "@/lib/careerData";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  FileText, Linkedin, MessagesSquare, ThumbsUp, Sparkles, Loader2, Send, Copy, Download, ExternalLink, User,
} from "lucide-react";

type Sub = "cv" | "linkedin" | "interview" | "endorse" | "profile";

const TABS: { id: Sub; label: string; icon: React.ElementType }[] = [
  { id: "cv", label: "CV Builder", icon: FileText },
  { id: "linkedin", label: "LinkedIn Posts", icon: Linkedin },
  { id: "interview", label: "Interview Prep", icon: MessagesSquare },
  { id: "endorse", label: "Endorsements", icon: ThumbsUp },
  { id: "profile", label: "Public Profile", icon: User },
];

export default function CareerKitView() {
  const [sub, setSub] = useState<Sub>("cv");
  const [roadmap] = useLocalState<RoadmapItem[]>("cmo-roadmap", ROADMAP_DATA);
  const [portfolio] = useLocalState<PortfolioEntry[]>("cmo-portfolio", []);
  const [certs] = useLocalState<Certification[]>("cmo-certs", []);
  const [endorsements, setEndorsements] = useLocalState<Endorsement[]>("cmo-endorsements", []);
  const [profile, setProfile] = useCloudState<PublicProfile>("cmo-profile", DEFAULT_PROFILE);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Career Kit</h2>
        <p className="text-muted-foreground text-sm mt-1">
          CV builder, AI-powered post writing, mock interviews, and a shareable profile.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setSub(t.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition whitespace-nowrap",
              sub === t.id
                ? "bg-primary/10 text-primary border-primary/40 glow-gold"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {sub === "cv" && <CvBuilder roadmap={roadmap} portfolio={portfolio} certs={certs} profile={profile} />}
      {sub === "linkedin" && <LinkedInGenerator roadmap={roadmap} portfolio={portfolio} certs={certs} />}
      {sub === "interview" && <InterviewPrep roadmap={roadmap} />}
      {sub === "endorse" && <EndorsementsPanel roadmap={roadmap} endorsements={endorsements} setEndorsements={setEndorsements} />}
      {sub === "profile" && <ProfileEditor profile={profile} setProfile={setProfile} />}
    </div>
  );
}

/* -------------------- CV Builder -------------------- */

function CvBuilder({
  roadmap, portfolio, certs, profile,
}: { roadmap: RoadmapItem[]; portfolio: PortfolioEntry[]; certs: Certification[]; profile: PublicProfile }) {
  const completedSkills = roadmap.flatMap((p) => p.skills.filter((s) => s.completed).map((s) => ({ phase: p.title, name: s.name })));
  const passedCerts = certs.filter((c) => c.status === "passed");

  const buildCv = () => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const w = doc.internal.pageSize.getWidth();
    const margin = 18;
    const gold: [number, number, number] = [212, 175, 55];
    const dark: [number, number, number] = [30, 30, 30];
    const gray: [number, number, number] = [110, 110, 110];
    let y = 22;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(...dark);
    doc.text(profile.displayName || "Your Name", margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...gold);
    doc.text(profile.headline, margin, y);
    y += 5;
    doc.setFontSize(9);
    doc.setTextColor(...gray);
    const contact = [profile.email, profile.linkedin].filter(Boolean).join("  •  ");
    if (contact) { doc.text(contact, margin, y); y += 5; }

    doc.setDrawColor(...gold);
    doc.setLineWidth(0.6);
    doc.line(margin, y, w - margin, y);
    y += 6;

    const section = (title: string) => {
      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(...dark);
      doc.text(title.toUpperCase(), margin, y);
      y += 1.5;
      doc.setFillColor(...gold);
      doc.rect(margin, y, 20, 0.8, "F");
      y += 5;
    };

    if (profile.bio) {
      section("Summary");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(60, 60, 60);
      const lines = doc.splitTextToSize(profile.bio, w - margin * 2);
      doc.text(lines, margin, y);
      y += lines.length * 4 + 4;
    }

    if (completedSkills.length > 0) {
      section("Skills");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(50, 50, 50);
      const grouped = new Map<string, string[]>();
      completedSkills.forEach((s) => {
        const arr = grouped.get(s.phase) || [];
        arr.push(s.name);
        grouped.set(s.phase, arr);
      });
      grouped.forEach((skills, phase) => {
        if (y > 265) { doc.addPage(); y = 20; }
        doc.setFont("helvetica", "bold");
        doc.text(phase, margin, y);
        y += 4;
        doc.setFont("helvetica", "normal");
        const line = doc.splitTextToSize(skills.join(" • "), w - margin * 2);
        doc.text(line, margin, y);
        y += line.length * 4 + 3;
      });
    }

    if (passedCerts.length > 0) {
      section("Certifications");
      autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [["Certification", "Issuer", "Date"]],
        body: passedCerts.map((c) => [c.name, c.issuer, c.passedDate || "—"]),
        styles: { fontSize: 8.5, cellPadding: 2 },
        headStyles: { fillColor: gold, textColor: dark },
        theme: "grid",
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      y = (doc as any).lastAutoTable.finalY + 6;
    }

    if (portfolio.length > 0) {
      section("Selected Campaigns");
      portfolio.slice(0, 6).forEach((p) => {
        if (y > 255) { doc.addPage(); y = 20; }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...dark);
        doc.text(p.title, margin, y);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(...gray);
        doc.text(`${p.client} • ${p.platform} • ${p.date}`, margin, y + 4);
        y += 9;
        if (p.results) {
          doc.setFontSize(9);
          doc.setTextColor(60, 60, 60);
          const lines = doc.splitTextToSize(`Results: ${p.results}`, w - margin * 2);
          doc.text(lines, margin, y);
          y += lines.length * 4 + 3;
        }
      });
    }

    doc.save(`${(profile.displayName || "cv").replace(/\s+/g, "_")}_CV.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="text-sm font-medium mb-3">Auto-generated from your data</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <Stat n={completedSkills.length} label="Skills" />
          <Stat n={passedCerts.length} label="Certs" />
          <Stat n={portfolio.length} label="Campaigns" />
          <Stat n={roadmap.filter((r) => r.skills.every((s) => s.completed)).length} label="Phases done" />
        </div>
      </div>
      <button
        onClick={buildCv}
        className="w-full py-3 gradient-gold text-primary-foreground rounded-lg font-medium flex items-center justify-center gap-2"
      >
        <Download className="w-4 h-4" /> Download CV as PDF
      </button>
      <p className="text-xs text-muted-foreground text-center">
        CV pulls your public profile (Career Kit → Public Profile), completed roadmap skills, passed certifications and portfolio entries.
      </p>
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <div className="text-2xl font-bold text-primary">{n}</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</div>
    </div>
  );
}

/* -------------------- LinkedIn Post Generator -------------------- */

const LINKEDIN_SYSTEM = `You are a LinkedIn ghostwriter for a rising marketer.
Write posts that:
- Open with a scroll-stopping hook line
- Use short paragraphs (1-2 lines), plenty of whitespace
- Share a specific insight, lesson or milestone (avoid vague motivation)
- End with a soft call-to-action question
- No hashtag spam (max 3, only if useful). No emojis unless requested.
Return ONE finished post ready to paste. No preamble, no options.`;

function LinkedInGenerator({
  roadmap, portfolio, certs,
}: { roadmap: RoadmapItem[]; portfolio: PortfolioEntry[]; certs: Certification[] }) {
  const [topic, setTopic] = useState("");
  const [post, setPost] = useState("");
  const [loading, setLoading] = useState(false);

  const suggestions = [
    ...roadmap.flatMap((r) => r.skills.filter((s) => s.completed).slice(0, 2).map((s) => `Just leveled up on ${s.name}. Sharing my top takeaway.`)),
    ...certs.filter((c) => c.status === "passed").slice(0, 3).map((c) => `Just passed the ${c.name} (${c.issuer}) — here's what I actually learned.`),
    ...portfolio.slice(0, 2).map((p) => `Campaign teardown: ${p.title} for ${p.client} — what worked, what didn't.`),
  ].slice(0, 6);

  const generate = async (prompt: string) => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setPost("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`https://lugeegdpwmubqgbwhzxs.supabase.co/functions/v1/ai-coach`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          system: LINKEDIN_SYSTEM,
          messages: [{ role: "user", content: `Write a LinkedIn post about: ${prompt}` }],
        }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const p = line.slice(5).trim();
          if (!p || p === "[DONE]") continue;
          try {
            const j = JSON.parse(p);
            const delta = j.choices?.[0]?.delta?.content;
            if (delta) { text += delta; setPost(text); }
          } catch { /* keepalive */ }
        }
      }
    } catch (e) {
      toast({ title: "Could not generate", description: e instanceof Error ? e.message : "Unknown", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {suggestions.length > 0 && (
        <div>
          <div className="text-xs text-muted-foreground mb-2">Suggested from your progress:</div>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button key={s} onClick={() => { setTopic(s); generate(s); }} className="text-xs bg-card border border-border rounded-full px-3 py-1 hover:border-primary/40 hover:text-primary">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="What should the post be about?"
          className="flex-1 bg-card border border-border rounded-lg px-3 py-2 text-sm"
        />
        <button
          onClick={() => generate(topic)}
          disabled={loading || !topic.trim()}
          className="px-4 rounded-lg gradient-gold text-primary-foreground disabled:opacity-40 flex items-center gap-1.5 text-sm"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Generate
        </button>
      </div>

      {post && (
        <div className="bg-card border border-border rounded-xl p-4 space-y-3">
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{post}</div>
          <div className="flex justify-end">
            <button
              onClick={() => { navigator.clipboard.writeText(post); toast({ title: "Copied to clipboard" }); }}
              className="text-xs flex items-center gap-1 text-primary hover:underline"
            >
              <Copy className="w-3.5 h-3.5" /> Copy post
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------- Interview Prep -------------------- */

const INTERVIEW_SYSTEM = `You are a senior hiring manager conducting a mock interview for a marketing role.
Rules:
- Ask ONE question at a time. Wait for the candidate's answer.
- After they answer, give a short critique (Strengths / Improvements / Model answer bullet points).
- Then ask a follow-up question that probes deeper.
- Keep the tone respectful but demanding. Use markdown headings.`;

interface Msg { role: "user" | "assistant"; content: string }

function InterviewPrep({ roadmap }: { roadmap: RoadmapItem[] }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("Growth Marketing Manager");
  const scroll = useRef<HTMLDivElement>(null);

  const completed = roadmap.flatMap((r) => r.skills.filter((s) => s.completed).map((s) => s.name));

  const start = (customRole?: string) => {
    const r = customRole || role;
    const skillsBlurb = completed.length > 0 ? `The candidate reports these completed skills: ${completed.join(", ")}.` : "The candidate is early-career.";
    const opener: Msg = {
      role: "user",
      content: `Interview me for a ${r} role. ${skillsBlurb} Start with your first question.`,
    };
    setMessages([opener]);
    send([opener]);
  };

  const send = async (msgs: Msg[]) => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`https://lugeegdpwmubqgbwhzxs.supabase.co/functions/v1/ai-coach`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ system: INTERVIEW_SYSTEM, messages: msgs }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      let buffer = "";
      setMessages([...msgs, { role: "assistant", content: "" }]);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const p = line.slice(5).trim();
          if (!p || p === "[DONE]") continue;
          try {
            const j = JSON.parse(p);
            const delta = j.choices?.[0]?.delta?.content;
            if (delta) { text += delta; setMessages([...msgs, { role: "assistant", content: text }]); }
          } catch { /* ignore */ }
        }
      }
      scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: "smooth" });
    } catch (e) {
      toast({ title: "Interviewer offline", description: e instanceof Error ? e.message : "Unknown", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const answer = () => {
    if (!input.trim() || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: input.trim() }];
    setMessages(next);
    setInput("");
    send(next);
  };

  return (
    <div className="space-y-3">
      {messages.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-6 space-y-3">
          <div className="text-sm font-medium">Pick a role to interview for</div>
          <input value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-secondary rounded-lg px-3 py-2 text-sm border border-border" />
          <div className="flex flex-wrap gap-1.5">
            {["Digital Marketing Specialist", "Growth Marketing Manager", "Performance Marketing Manager", "Brand Manager", "CMO"].map((r) => (
              <button key={r} onClick={() => { setRole(r); start(r); }} className="text-xs bg-secondary border border-border rounded-full px-3 py-1 hover:border-primary/40">
                {r}
              </button>
            ))}
          </div>
          <button onClick={() => start()} className="w-full py-2 gradient-gold text-primary-foreground rounded-lg font-medium text-sm">
            Start Mock Interview
          </button>
        </div>
      ) : (
        <>
          <div ref={scroll} className="bg-card border border-border rounded-xl p-4 space-y-3 max-h-[55vh] overflow-y-auto">
            {messages.slice(1).map((m, i) => (
              <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                  m.role === "user" ? "gradient-gold text-primary-foreground" : "bg-secondary text-secondary-foreground"
                )}>
                  {m.role === "assistant"
                    ? <div className="prose prose-sm prose-invert max-w-none prose-headings:text-primary prose-strong:text-primary"><ReactMarkdown>{m.content || "…"}</ReactMarkdown></div>
                    : <p className="whitespace-pre-wrap">{m.content}</p>}
                </div>
              </div>
            ))}
            {loading && <div className="text-xs text-muted-foreground flex items-center gap-1.5"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Interviewer thinking…</div>}
          </div>
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); answer(); } }}
              placeholder="Your answer…"
              rows={2}
              disabled={loading}
              className="flex-1 resize-none bg-card border border-border rounded-lg p-3 text-sm"
            />
            <button onClick={answer} disabled={loading || !input.trim()} className="p-3 rounded-lg gradient-gold text-primary-foreground disabled:opacity-40">
              <Send className="w-4 h-4" />
            </button>
          </div>
          <button onClick={() => setMessages([])} className="text-xs text-muted-foreground hover:text-destructive">End interview</button>
        </>
      )}
    </div>
  );
}

/* -------------------- Endorsements -------------------- */

function EndorsementsPanel({
  roadmap, endorsements, setEndorsements,
}: {
  roadmap: RoadmapItem[];
  endorsements: Endorsement[];
  setEndorsements: (v: Endorsement[] | ((prev: Endorsement[]) => Endorsement[])) => void;
}) {
  const isConfident = (name: string) => endorsements.find((e) => e.skillName === name)?.confident;

  const toggle = (name: string) => {
    const cur = endorsements.find((e) => e.skillName === name);
    if (cur) {
      setEndorsements(endorsements.map((e) => (e.skillName === name ? { ...e, confident: !e.confident, at: new Date().toISOString() } : e)));
    } else {
      setEndorsements([...endorsements, { skillName: name, confident: true, at: new Date().toISOString() }]);
    }
  };

  const confidentCount = endorsements.filter((e) => e.confident).length;

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl p-4 text-center">
        <div className="text-3xl font-bold text-primary">{confidentCount}</div>
        <div className="text-xs text-muted-foreground uppercase tracking-wide">Skills you'd stand behind today</div>
      </div>

      <p className="text-xs text-muted-foreground">
        Tap the ✅ to mark a skill you'd feel confident being tested on right now. These show up on your public profile as "self-endorsed".
      </p>

      {roadmap.map((phase) => (
        <div key={phase.id} className="bg-card border border-border rounded-lg p-3 space-y-2">
          <div className="text-sm font-medium text-primary">{phase.title}</div>
          <div className="grid gap-1.5">
            {phase.skills.map((s) => (
              <button
                key={s.name}
                onClick={() => toggle(s.name)}
                className={cn(
                  "flex items-center justify-between text-left text-xs px-3 py-1.5 rounded-md border transition",
                  isConfident(s.name) ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30"
                )}
              >
                <span>{s.name}</span>
                {isConfident(s.name) ? <span>✅ Confident</span> : <span className="text-[10px]">Tap to endorse</span>}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------- Profile Editor -------------------- */

function ProfileEditor({
  profile, setProfile,
}: { profile: PublicProfile; setProfile: (v: PublicProfile | ((p: PublicProfile) => PublicProfile)) => void }) {
  const url = profile.slug ? `${window.location.origin}/u/${profile.slug}` : "";

  return (
    <div className="space-y-4">
      <div className="grid gap-2">
        <label className="text-xs text-muted-foreground">Public URL slug</label>
        <input
          value={profile.slug}
          onChange={(e) => setProfile({ ...profile, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-") })}
          placeholder="yourname"
          className="input-field"
        />
        {url && (
          <div className="text-xs text-primary flex items-center gap-1">
            <a href={url} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
              {url} <ExternalLink className="w-3 h-3" />
            </a>
            <button onClick={() => { navigator.clipboard.writeText(url); toast({ title: "Link copied" }); }} className="ml-2 text-muted-foreground hover:text-primary">
              <Copy className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-2">
        <input className="input-field" placeholder="Display name" value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} />
        <input className="input-field" placeholder="Headline" value={profile.headline} onChange={(e) => setProfile({ ...profile, headline: e.target.value })} />
        <input className="input-field" placeholder="Email (optional)" value={profile.email || ""} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
        <input className="input-field" placeholder="LinkedIn URL (optional)" value={profile.linkedin || ""} onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })} />
        <input className="input-field sm:col-span-2" placeholder="Avatar URL (optional)" value={profile.avatarUrl || ""} onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })} />
      </div>

      <textarea
        className="input-field w-full min-h-[100px]"
        placeholder="Short bio"
        value={profile.bio}
        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
      />

      <div className="bg-card border border-border rounded-lg p-3 space-y-2">
        <div className="text-sm font-medium">Sections to show publicly</div>
        {(["showPortfolio", "showRoadmap", "showCerts", "showEndorsements"] as const).map((k) => (
          <label key={k} className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={profile[k]} onChange={(e) => setProfile({ ...profile, [k]: e.target.checked })} />
            {k === "showPortfolio" && "Portfolio campaigns"}
            {k === "showRoadmap" && "Roadmap progress"}
            {k === "showCerts" && "Certifications"}
            {k === "showEndorsements" && "Self-endorsed skills"}
          </label>
        ))}
      </div>

      <p className="text-[11px] text-muted-foreground">
        Public profile pulls data from this browser only (data is local). Recruiters visiting your link on another device will see it live only when this browser has synced — a good reason to add cloud sync later.
      </p>
    </div>
  );
}
