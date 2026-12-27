import { useId, useState } from "react";
import { format } from "date-fns";
import { field } from "@/components/admin/parts";
import { primaryButton, secondaryButton } from "@/components/learn/styles";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEntryChange } from "@/hooks/useEntry";
import type { Certification, HeldCertification } from "@/lib/certifications";
import { saveHeld } from "@/lib/entry";
import { isWebLink } from "@/lib/programProgress";
import { cn } from "@/lib/utils";

/** Adds a certificate to the learner's list, or changes its date and link. */
export default function CertificationDialog({ certification, held, close }: { certification: Certification | null; held?: HeldCertification; close: () => void }) {
  return (
    <Dialog open={Boolean(certification)} onOpenChange={(open) => !open && close()}>
      <DialogContent>{certification && <Form key={certification.id} certification={certification} held={held} close={close} />}</DialogContent>
    </Dialog>
  );
}

function Form({ certification, held, close }: { certification: Certification; held?: HeldCertification; close: () => void }) {
  const id = useId();
  const change = useEntryChange();
  const [link, setLink] = useState(held?.proof_url ?? "");
  const [tried, setTried] = useState(false);
  const badLink = tried && !isWebLink(link);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!isWebLink(link)) return;
        const earned_on = String(new FormData(e.currentTarget).get("earned"));
        change.mutate({ run: () => saveHeld({ certification_id: certification.id, earned_on, proof_url: link.trim() }), done: held ? "Certificate updated" : "Added to your list" }, { onSuccess: close });
      }}
    >
      <DialogHeader>
        <DialogTitle>{held ? "Update your certificate" : "Add your certificate"}</DialogTitle>
        <DialogDescription>{certification.name}</DialogDescription>
      </DialogHeader>
      <div className="mt-5 space-y-4 text-sm font-semibold">
        <div>
          <label htmlFor={`${id}-earned`}>Date you earned it</label>
          <input id={`${id}-earned`} name="earned" type="date" required min="2005-01-01" max={format(new Date(), "yyyy-MM-dd")} defaultValue={held?.earned_on} className={cn(field, "mt-1.5 h-11 font-normal")} />
        </div>
        <div>
          <label htmlFor={`${id}-link`}>Proof link</label>
          <input id={`${id}-link`} type="text" inputMode="url" required maxLength={1000} placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} aria-invalid={badLink} aria-describedby={`${id}-help`} className={cn(field, "mt-1.5 h-11 font-normal")} />
          <p id={`${id}-help`} className={cn("mt-1.5 font-normal", badLink ? "text-destructive" : "text-muted-foreground")}>
            {badLink ? "Enter the full link, starting with https://" : "The provider's verification link, or a shared link to the certificate file. It must show your name and open without signing in."}
          </p>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={close} className={secondaryButton}>Cancel</button>
        <button type="submit" disabled={change.isPending} className={primaryButton}>{change.isPending ? "Saving…" : "Save"}</button>
      </div>
    </form>
  );
}
