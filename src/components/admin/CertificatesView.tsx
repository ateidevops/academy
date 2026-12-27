import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge, ConfirmDialog, Empty, field, LoadError, Loading, SearchBox, smallButton, td, th, type Confirmation } from "@/components/admin/parts";
import { panel, primaryButton, secondaryButton, textLink } from "@/components/learn/styles";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAdminChange, useCertificates } from "@/hooks/useAdminData";
import { useRole } from "@/hooks/useRole";
import { renameCertificate, setCertificateWithdrawn } from "@/lib/admin";
import { formatIssued, type CertificateRow } from "@/lib/certificates";
import { cn } from "@/lib/utils";

const STEP = 50;

export default function CertificatesView() {
  const { isSuperAdmin } = useRole();
  const { data, error, refetch } = useCertificates();
  const change = useAdminChange();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(STEP);
  const [ask, setAsk] = useState<Confirmation | null>(null);
  const [renaming, setRenaming] = useState<CertificateRow | null>(null);

  if (error) return <LoadError title="Couldn't load certificates" error={error} retry={refetch} />;
  if (!data) return <Loading>Loading certificates…</Loading>;

  const q = query.trim().toLowerCase();
  const shown = data.filter((c) => `${c.recipient_name} ${c.title} ${c.code}`.toLowerCase().includes(q));

  const withdraw = (c: CertificateRow) =>
    setAsk({
      title: `Withdraw ${c.recipient_name}'s certificate?`,
      body: `Anyone who checks ${c.code} will see that it is no longer valid. You can restore it later.`,
      action: "Withdraw",
      run: () => change.mutate({ run: () => setCertificateWithdrawn(c.code, true), done: "Certificate withdrawn" }),
    });

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{data.length} issued</h2>
        <SearchBox value={query} onChange={setQuery} label="Search name, course or number" />
      </div>
      <div className="mt-5">
        {shown.length === 0 ? (
          <Empty>{data.length === 0 ? "No certificates have been issued yet." : `Nothing matches "${query}".`}</Empty>
        ) : (
          <div className={cn(panel, "relative overflow-x-auto")}>
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className={th}>Learner</th>
                  <th scope="col" className={th}>Course</th>
                  <th scope="col" className={th}>Issued</th>
                  <th scope="col" className={th}>Number</th>
                  {isSuperAdmin && <th scope="col" className={th}><span className="sr-only">Actions</span></th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {shown.slice(0, limit).map((c) => (
                  <tr key={c.id}>
                    <td className={cn(td, "font-semibold")}>{c.recipient_name}</td>
                    <td className={td}>{c.title}</td>
                    <td className={cn(td, "whitespace-nowrap")}>{formatIssued(c.issued_at)}</td>
                    <td className={cn(td, "whitespace-nowrap")}>
                      <Link to={`/certificate/${c.code}`} className={textLink}>{c.code}</Link> {c.revoked_at && <Badge tone="red">Withdrawn</Badge>}
                    </td>
                    {isSuperAdmin && (
                      <td className={td}>
                        <div className="flex justify-end gap-2">
                          <button type="button" disabled={change.isPending} onClick={() => setRenaming(c)} className={smallButton} aria-label={`Fix the name on ${c.code}`}>Fix name</button>
                          {c.revoked_at ? (
                            <button type="button" disabled={change.isPending} onClick={() => change.mutate({ run: () => setCertificateWithdrawn(c.code, false), done: "Certificate restored" })} className={smallButton} aria-label={`Restore ${c.code}`}>Restore</button>
                          ) : (
                            <button type="button" disabled={change.isPending} onClick={() => withdraw(c)} className={cn(smallButton, "text-destructive")} aria-label={`Withdraw ${c.code}`}>Withdraw</button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {shown.length > limit && <button type="button" onClick={() => setLimit(limit + STEP)} className={cn(smallButton, "mt-4")}>Show more</button>}
      <ConfirmDialog ask={ask} close={() => setAsk(null)} />
      <Dialog open={Boolean(renaming)} onOpenChange={(open) => !open && setRenaming(null)}>
        <DialogContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(new FormData(e.currentTarget).get("name"));
              change.mutate({ run: () => renameCertificate(renaming!.code, name), done: "Name changed" }, { onSuccess: () => setRenaming(null) });
            }}
          >
            <DialogHeader>
              <DialogTitle>Fix the name</DialogTitle>
              <DialogDescription>The certificate for {renaming?.title} keeps its number. If the learner already downloaded it, they need to download it again.</DialogDescription>
            </DialogHeader>
            <label htmlFor="certificate-name" className="mt-5 block text-sm font-semibold">Name on the certificate</label>
            <input id="certificate-name" name="name" defaultValue={renaming?.recipient_name} required minLength={2} maxLength={80} className={cn(field, "mt-1.5 h-11")} />
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setRenaming(null)} className={secondaryButton}>Cancel</button>
              <button type="submit" disabled={change.isPending} className={primaryButton}>Save</button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
