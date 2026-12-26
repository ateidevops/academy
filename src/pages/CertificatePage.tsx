import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Copy, Download, Image, Linkedin, Loader2, SearchX, ShieldAlert } from "lucide-react";
import CertificateCanvas from "@/components/CertificateCanvas";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { useAuth } from "@/hooks/useAuth";
import { certificateUrl, formatIssued, linkedInUrl, verifyCertificate } from "@/lib/certificates";
import { downloadPdf, downloadPng } from "@/lib/drawCertificate";
import { toast } from "@/hooks/use-toast";

const BUTTON = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold pop-sm pop-press disabled:opacity-60";

/** Public page for one certificate. Anyone can check it; the owner can also download and share it. */
export default function CertificatePage() {
  const { code = "" } = useParams<{ code: string }>();
  const { user, loading } = useAuth();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const { data: cert, isLoading, error, refetch } = useQuery({
    queryKey: ["certificate", code, user?.id],
    queryFn: () => verifyCertificate(code),
    enabled: !loading,
  });

  useEffect(() => {
    document.title = cert ? `${cert.recipient_name}: ${cert.title} certificate` : "Check a certificate | Atei DevOps Academy";
  }, [cert]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(certificateUrl(code.toUpperCase()));
      toast({ title: "Link copied" });
    } catch {
      toast({ title: "Couldn't copy the link", description: "Copy it from your browser's address bar instead." });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {loading || isLoading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking the certificate…
          </p>
        ) : error ? (
          <Notice icon={ShieldAlert} title="This certificate can't be checked right now">
            <p>The academy's records didn't respond, so this says nothing about whether the certificate is genuine.</p>
            <button type="button" onClick={() => refetch()} className={`${BUTTON} mt-5 bg-card`}>Try again</button>
          </Notice>
        ) : !cert ? (
          <Notice icon={SearchX} title="No certificate has this number">
            <p>Check that the link or number <strong className="text-foreground">{code}</strong> was copied in full. If it was, Atei DevOps Academy did not issue this certificate.</p>
          </Notice>
        ) : cert.revoked ? (
          <Notice icon={ShieldAlert} title="This certificate has been withdrawn">
            <p>Certificate {cert.code} was issued by Atei DevOps Academy but is no longer valid. <Link to="/contact" className="font-semibold text-primary underline">Contact the academy</Link> with any questions.</p>
          </Notice>
        ) : (
          <>
            <div className="flex items-start gap-3">
              <BadgeCheck className="mt-1 h-8 w-8 shrink-0 text-success" aria-hidden="true" />
              <div>
                <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                  {cert.is_owner ? "Well done. This one's yours." : "This certificate is genuine"}
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Atei DevOps Academy issued it to <strong className="text-foreground">{cert.recipient_name}</strong> on {formatIssued(cert.issued_at)} for completing{" "}
                  <strong className="text-foreground">{cert.title}</strong>.
                </p>
              </div>
            </div>

            <div className="mt-8 overflow-hidden rounded-2xl pop-lg">
              <CertificateCanvas ref={canvas} cert={cert} onReady={() => setReady(true)} />
            </div>

            {cert.is_owner && (
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" disabled={!ready} onClick={() => downloadPdf(canvas.current!, cert)} className={`${BUTTON} bg-primary text-primary-foreground`}>
                  <Download className="h-4 w-4" aria-hidden="true" /> Download PDF
                </button>
                <button type="button" disabled={!ready} onClick={() => downloadPng(canvas.current!, cert)} className={`${BUTTON} bg-card`}>
                  <Image className="h-4 w-4" aria-hidden="true" /> Download image
                </button>
                <a href={linkedInUrl(cert)} target="_blank" rel="noreferrer" className={`${BUTTON} bg-card`}>
                  <Linkedin className="h-4 w-4" aria-hidden="true" /> Add to LinkedIn
                </a>
                <button type="button" onClick={copyLink} className={`${BUTTON} bg-card`}>
                  <Copy className="h-4 w-4" aria-hidden="true" /> Copy link
                </button>
              </div>
            )}

            <p className="mt-8 max-w-2xl text-sm leading-6 text-muted-foreground">
              {cert.kind === "program"
                ? "To earn it, the learner finished every lesson, submitted a project for each of the 12 weeks and scored at least 80% in every weekly quiz."
                : "To earn it, the learner finished the lesson, flashcards and case studies, and scored at least 80% in the course quiz."}
            </p>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Notice({ icon: Icon, title, children }: { icon: typeof SearchX; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-card p-8 pop">
      <Icon className="h-8 w-8 text-primary" aria-hidden="true" />
      <h1 className="mt-4 font-display text-2xl font-extrabold">{title}</h1>
      <div className="mt-2 text-sm leading-6 text-muted-foreground">{children}</div>
    </div>
  );
}
