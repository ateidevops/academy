import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ROADMAP_DATA, type RoadmapItem, type PortfolioEntry } from "@/lib/store";
import { DEFAULT_PROFILE, type Certification, type Endorsement, type PublicProfile } from "@/lib/careerData";
import { Award, Briefcase, CheckCircle2, ExternalLink, Linkedin, Mail, ThumbsUp } from "lucide-react";

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

export default function PublicProfile() {
  const { slug } = useParams();
  const [profile] = useState<PublicProfile>(() => readLocal("cmo-profile", DEFAULT_PROFILE));
  const [roadmap] = useState<RoadmapItem[]>(() => readLocal("cmo-roadmap", ROADMAP_DATA));
  const [portfolio] = useState<PortfolioEntry[]>(() => readLocal("cmo-portfolio", []));
  const [certs] = useState<Certification[]>(() => readLocal("cmo-certs", []));
  const [endorsements] = useState<Endorsement[]>(() => readLocal("cmo-endorsements", []));

  useEffect(() => { document.title = `${profile.displayName || "Profile"} — CMO Ascent`; }, [profile.displayName]);

  if (!profile.slug || profile.slug !== slug) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-center px-6">
        <div>
          <div className="text-2xl font-display font-bold text-gradient-gold mb-2">Profile not found</div>
          <p className="text-sm text-muted-foreground mb-4">
            No public profile matches <code className="text-primary">/u/{slug}</code> on this device.
          </p>
          <Link to="/" className="text-primary hover:underline text-sm">← Back to app</Link>
        </div>
      </div>
    );
  }

  const totalSkills = roadmap.reduce((a, r) => a + r.skills.length, 0);
  const learned = roadmap.reduce((a, r) => a + r.skills.filter((s) => s.completed).length, 0);
  const passedCerts = certs.filter((c) => c.status === "passed");
  const confident = endorsements.filter((e) => e.confident);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <div className="border-b border-border bg-card">
        <div className="max-w-3xl mx-auto px-6 py-12 flex items-center gap-6">
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt="" className="w-24 h-24 rounded-full object-cover border-2 border-primary" />
          ) : (
            <div className="w-24 h-24 rounded-full gradient-gold flex items-center justify-center text-3xl font-bold text-primary-foreground">
              {(profile.displayName || "?").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-3xl font-display font-bold text-gradient-gold">{profile.displayName || "Untitled"}</h1>
            <div className="text-primary mt-1">{profile.headline}</div>
            <div className="flex gap-3 mt-3 text-xs">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="flex items-center gap-1 text-muted-foreground hover:text-primary">
                  <Mail className="w-3.5 h-3.5" /> {profile.email}
                </a>
              )}
              {profile.linkedin && (
                <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-muted-foreground hover:text-primary">
                  <Linkedin className="w-3.5 h-3.5" /> LinkedIn <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        {profile.bio && <p className="text-secondary-foreground leading-relaxed">{profile.bio}</p>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat n={`${learned}/${totalSkills}`} label="Skills" />
          <Stat n={`${passedCerts.length}`} label="Certifications" />
          <Stat n={`${portfolio.length}`} label="Campaigns" />
          <Stat n={`${confident.length}`} label="Self-endorsed" />
        </div>

        {profile.showRoadmap && (
          <Section title="Career Progress" icon={CheckCircle2}>
            {roadmap.map((phase) => {
              const done = phase.skills.filter((s) => s.completed).length;
              const pct = phase.skills.length > 0 ? Math.round((done / phase.skills.length) * 100) : 0;
              return (
                <div key={phase.id} className="bg-card border border-border rounded-lg p-3">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{phase.title}</span>
                    <span className="text-primary font-mono">{done}/{phase.skills.length}</span>
                  </div>
                  <div className="h-1.5 mt-2 bg-secondary rounded overflow-hidden">
                    <div className="h-full gradient-gold" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </Section>
        )}

        {profile.showCerts && passedCerts.length > 0 && (
          <Section title="Certifications" icon={Award}>
            <div className="grid sm:grid-cols-2 gap-2">
              {passedCerts.map((c) => (
                <div key={c.id} className="bg-card border border-border rounded-lg p-3">
                  <div className="font-medium text-sm">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.issuer} {c.passedDate && `• ${c.passedDate}`}</div>
                  {c.credentialUrl && (
                    <a href={c.credentialUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline mt-1 inline-flex items-center gap-1">
                      View credential <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {profile.showPortfolio && portfolio.length > 0 && (
          <Section title="Selected Campaigns" icon={Briefcase}>
            <div className="space-y-2">
              {portfolio.map((p) => (
                <div key={p.id} className="bg-card border border-border rounded-lg p-4">
                  <div className="flex justify-between gap-2">
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-muted-foreground">{p.date}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">{p.client} • {p.platform}</div>
                  {p.results && <p className="text-sm mt-2 text-secondary-foreground">{p.results}</p>}
                </div>
              ))}
            </div>
          </Section>
        )}

        {profile.showEndorsements && confident.length > 0 && (
          <Section title="Self-Endorsed Skills" icon={ThumbsUp}>
            <div className="flex flex-wrap gap-1.5">
              {confident.map((e) => (
                <span key={e.skillName} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/30">
                  {e.skillName}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">Self-reported: skills the candidate would feel confident being tested on today.</p>
          </Section>
        )}

        <div className="text-center text-xs text-muted-foreground pt-8 border-t border-border">
          Built with <Link to="/" className="text-primary hover:underline">CMO Ascent</Link>
        </div>
      </div>
    </div>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div className="bg-card border border-border rounded-lg p-3 text-center">
      <div className="text-2xl font-bold text-primary">{n}</div>
      <div className="text-[10px] text-muted-foreground uppercase tracking-wide mt-0.5">{label}</div>
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-display font-bold text-gradient-gold flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4" /> {title}
      </h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
