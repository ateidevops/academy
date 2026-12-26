import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Award, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { certificatesKey, useMyCertificates } from "@/hooks/useMyCertificates";
import { addToTracker, claimCertificate, type CertificateRow } from "@/lib/certificates";

interface Props {
  catalogId: string;
  title: string;
  stateKey: string;
  state: unknown;
}

/** Shown once a course or the program is finished: collect the certificate, or open the one already issued. */
export default function ClaimCertificate({ catalogId, title, stateKey, state }: Props) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: certificates, isLoading } = useMyCertificates();
  const issued = certificates?.find((c) => c.catalog_id === catalogId);
  const [name, setName] = useState<string | null>(null);
  const nameValue = name ?? (user?.user_metadata?.full_name as string | undefined) ?? "";
  const inputId = `certificate-name-${catalogId}`;

  const claim = useMutation({
    mutationFn: () => claimCertificate({ userId: user!.id, catalogId, name: nameValue, stateKey, state }),
    onSuccess: (cert) => {
      addToTracker([cert]);
      queryClient.setQueryData<CertificateRow[]>(certificatesKey(user!.id), (prev = []) => [cert, ...prev.filter((c) => c.id !== cert.id)]);
    },
  });

  return (
    <section className="rounded-3xl bg-pop-yellow p-6 text-ink pop sm:p-8" aria-live="polite">
      <div className="flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-card pop-sm">
          <Award className="h-7 w-7 text-primary" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          {!user ? (
            <>
              <h2 className="font-display text-2xl font-extrabold">You finished {title}</h2>
              <p className="mt-2 text-sm leading-6">Sign in to save your progress and collect your certificate.</p>
              <Link to="/auth" className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground pop-sm pop-press">
                Sign in <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          ) : isLoading ? (
            <p className="flex h-14 items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking your certificates…
            </p>
          ) : issued ? (
            <>
              <h2 className="font-display text-2xl font-extrabold">Your certificate is ready</h2>
              <p className="mt-2 text-sm leading-6">
                Awarded to {issued.recipient_name} for finishing {title}.
              </p>
              <Link to={`/certificate/${issued.code}`} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground pop-sm pop-press">
                View and download <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                claim.mutate();
              }}
            >
              <h2 className="font-display text-2xl font-extrabold">You finished {title}</h2>
              <label htmlFor={inputId} className="mt-4 block text-sm font-semibold">
                Your name as it should appear on the certificate
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <input
                  id={inputId}
                  value={nameValue}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  aria-describedby={`${inputId}-help`}
                  className="h-11 w-full rounded-full bg-card px-5 text-sm pop-sm sm:max-w-xs"
                />
                <button
                  type="submit"
                  disabled={claim.isPending}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground pop-sm pop-press disabled:opacity-70"
                >
                  {claim.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {claim.isPending ? "Issuing…" : "Get my certificate"}
                </button>
              </div>
              <p id={`${inputId}-help`} className="mt-3 text-xs leading-5">
                Check the spelling, because it can't be changed afterwards. Anyone with the certificate's link can see your name, the course and the date.
              </p>
              {claim.error && (
                <p role="alert" className="mt-3 rounded-2xl border-2 border-ink bg-card px-4 py-3 text-sm font-medium">
                  {claim.error.message}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
