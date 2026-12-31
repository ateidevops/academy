import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { Award, CalendarDays, Linkedin, Loader2, Pencil } from "lucide-react";
import ReadyBadge from "@/components/entry/ReadyBadge";
import { certificateLink } from "@/components/learn/ItemCard";
import { panel, primaryButton, secondaryButton, textLink } from "@/components/learn/styles";
import DeleteAccount from "@/components/learn/DeleteAccount";
import EmailSettings from "@/components/learn/EmailSettings";
import PageFrame from "@/components/learn/PageFrame";
import ShareProfile from "@/components/learn/ShareProfile";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useCloudState } from "@/hooks/useCloudState";
import { useEntry } from "@/hooks/useEntry";
import { useLearnerName } from "@/hooks/useLearnerName";
import { useLearning } from "@/hooks/useLearning";
import { DEFAULT_PROFILE, ownText, type ProfileDetails } from "@/lib/careerData";
import { certificateUrl, formatIssued } from "@/lib/certificates";
import { isWebLink } from "@/lib/programProgress";

const SHOWN = 6;

const copyLink = async (code: string) => {
  try {
    await navigator.clipboard.writeText(certificateUrl(code));
    toast({ title: "Certificate link copied", description: "Anyone with the link can check that it's genuine." });
  } catch {
    toast({ title: "Couldn't copy the link", description: "Open the certificate and copy its address instead." });
  }
};

export default function Profile() {
  const { user } = useAuth();
  const { fullName } = useLearnerName();
  const { application } = useEntry();
  const { all, find, certificates } = useLearning();
  const [profile, setProfile] = useCloudState<ProfileDetails>("cmo-profile", DEFAULT_PROFILE);
  const [editing, setEditing] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const earned = certificates.list.filter((c) => !c.revoked_at);
  const revoked = new Set(certificates.list.filter((c) => c.revoked_at).map((c) => c.catalog_id));
  const ready = all.filter((i) => i.kind !== "week" && i.pct >= 100 && !i.certificate && !i.awaitingReview && !revoked.has(i.id));
  const known = !certificates.isLoading && !certificates.error;
  const { headline, bio } = ownText(profile);

  return (
    <PageFrame title="My profile">
      <section className={`mt-6 flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-10 ${panel}`} aria-label="About you">
        <span aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-pop-yellow font-display text-3xl font-bold text-ink">
          {(fullName || user?.email || "?")[0].toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-3xl font-normal">{fullName || "Add your name"}</h2>
          {application.data?.approved_at && <p className="mt-2"><ReadyBadge approvedAt={application.data.approved_at} /></p>}
          {headline && <p className="mt-1">{headline}</p>}
          {user?.created_at && (
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <CalendarDays className="h-4 w-4" aria-hidden="true" /> Joined {new Date(user.created_at).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}
            </p>
          )}
          {bio && <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-6">{bio}</p>}
        </div>
        <div className="flex flex-wrap gap-3 self-start sm:self-center">
          {profile.linkedin && isWebLink(profile.linkedin) && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className={secondaryButton}><Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn</a>
          )}
          <button type="button" onClick={() => setEditing(true)} className={secondaryButton}><Pencil className="h-4 w-4" aria-hidden="true" /> Edit profile</button>
        </div>
      </section>

      <section className={`mt-4 p-6 sm:p-10 ${panel}`}>
        <h2 className="text-xl font-bold">Certifications</h2>
        {certificates.isLoading && (
          <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading your certificates…</p>
        )}
        {certificates.error && (
          <div className="mt-5 text-sm">
            <p>Your certificates couldn't be loaded. Your course progress is safe.</p>
            <button type="button" onClick={() => certificates.refetch()} className={`mt-3 ${secondaryButton}`}>Try again</button>
          </div>
        )}
        {known && ready.length > 0 && (
          <>
            <h3 className="mt-6 font-bold">Ready to collect</h3>
            <ul className="mt-3 space-y-3">
              {ready.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-secondary px-4 py-3">
                  <span className="font-semibold">{i.title}</span>
                  <Link to={certificateLink(i)!.to} className={primaryButton}>Get certificate</Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {known && earned.length > 0 && (
          <>
            <h3 className="mt-6 font-bold">Earned</h3>
            <ul className="mt-4 grid gap-x-10 gap-y-7 md:grid-cols-2">
              {(showAll ? earned : earned.slice(0, SHOWN)).map((c) => (
                <li key={c.id} className="flex gap-4">
                  <Badge />
                  <div className="min-w-0 text-sm">
                    <Link to={`/certificate/${c.code}`} className={`text-base ${textLink}`}>{c.title}</Link>
                    <p className="mt-0.5">Issued {formatIssued(c.issued_at)}</p>
                    <p className="mt-1 flex flex-wrap gap-x-4">
                      <button type="button" onClick={() => copyLink(c.code)} className={textLink}>Copy link</button>
                      {find(c.catalog_id) && <Link to={find(c.catalog_id)!.href} className={textLink}>Review the course</Link>}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {earned.length > SHOWN && (
              <button type="button" onClick={() => setShowAll((s) => !s)} className="mx-auto mt-8 block text-sm font-semibold hover:underline">{showAll ? "Show less" : `Show all ${earned.length}`}</button>
            )}
          </>
        )}
        {known && earned.length === 0 && ready.length === 0 && (
          <p className="mt-4 max-w-xl text-sm leading-6">
            No certificates yet. Finish a course and score 80% in its quiz to earn one. <Link to="/app/courses" className={textLink}>See all courses</Link>
          </p>
        )}
      </section>

      <ShareProfile />

      <EmailSettings />

      <DeleteAccount />

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <EditProfile
            start={{ displayName: fullName, headline, bio, linkedin: profile.linkedin ?? "" }}
            onSave={(fields) => {
              setProfile((prev) => ({ ...prev, ...fields }));
              setEditing(false);
              toast({ title: "Profile saved" });
            }}
          />
        </DialogContent>
      </Dialog>
    </PageFrame>
  );
}

function Badge() {
  return (
    <span aria-hidden="true" className="relative h-12 w-11 shrink-0">
      <svg viewBox="0 0 44 48" className="absolute inset-0 text-pop-yellow"><path d="M19 1.7a6 6 0 0 1 6 0l15 8.6a6 6 0 0 1 3 5.2v17a6 6 0 0 1-3 5.2l-15 8.6a6 6 0 0 1-6 0L4 37.7a6 6 0 0 1-3-5.2v-17a6 6 0 0 1 3-5.2z" fill="hsl(var(--pop-yellow))" /></svg>
      <Award className="absolute left-2.5 top-3 h-6 w-6 text-ink" />
    </span>
  );
}

type Fields = { displayName: string; headline: string; bio: string; linkedin: string };

function EditProfile({ start, onSave }: { start: Fields; onSave: (fields: Fields) => void }) {
  const [fields, setFields] = useState(start);
  const id = useId();
  const badLink = fields.linkedin.trim() !== "" && !isWebLink(fields.linkedin);
  const input = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm";
  const set = (key: keyof Fields) => (e: { target: { value: string } }) => setFields((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (badLink) return;
        onSave({ displayName: fields.displayName.trim(), headline: fields.headline.trim(), bio: fields.bio.trim(), linkedin: fields.linkedin.trim() });
      }}
    >
      <DialogHeader>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Your CV in the career kit uses these details too, and so does your public page while you share it. Certificates you already have keep the name they were issued with.</DialogDescription>
      </DialogHeader>
      <div className="mt-5 space-y-4 text-sm font-semibold">
        <div><label htmlFor={`${id}-name`}>Name</label><input id={`${id}-name`} required maxLength={80} autoComplete="name" value={fields.displayName} onChange={set("displayName")} className={input} /></div>
        <div><label htmlFor={`${id}-headline`}>Headline</label><input id={`${id}-headline`} maxLength={100} placeholder="For example, Social media manager in Nairobi" value={fields.headline} onChange={set("headline")} className={input} /></div>
        <div>
          <label htmlFor={`${id}-linkedin`}>LinkedIn address</label>
          <input id={`${id}-linkedin`} placeholder="https://www.linkedin.com/in/your-name" value={fields.linkedin} onChange={set("linkedin")} aria-invalid={badLink} aria-describedby={badLink ? `${id}-error` : undefined} className={input} />
          {badLink && <p id={`${id}-error`} className="mt-1.5 text-destructive">Enter the full address, starting with https://</p>}
        </div>
        <div><label htmlFor={`${id}-bio`}>About you</label><textarea id={`${id}-bio`} rows={4} maxLength={600} value={fields.bio} onChange={set("bio")} className={input} /></div>
      </div>
      <div className="mt-6 flex justify-end"><button type="submit" className={primaryButton}>Save profile</button></div>
    </form>
  );
}
