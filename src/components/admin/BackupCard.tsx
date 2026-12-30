import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { formatDay, smallButton } from "@/components/admin/parts";
import { panel } from "@/components/learn/styles";
import { fetchBackup, fetchLastBackup } from "@/lib/admin";
import { backupFileName, buildBackupFile } from "@/lib/backup";
import { cn } from "@/lib/utils";

const LATE = 7 * 864e5;

export default function BackupCard() {
  const last = useQuery({ queryKey: ["admin", "backup"], queryFn: fetchLastBackup });
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const download = async () => {
    setBusy(true);
    try {
      const now = new Date();
      const url = URL.createObjectURL(new Blob([buildBackupFile(await fetchBackup(), now)], { type: "application/sql" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = backupFileName(now);
      link.click();
      URL.revokeObjectURL(url);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The backup couldn't be made. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const late = last.data !== undefined && (!last.data || Date.now() - Date.parse(last.data) > LATE);
  return (
    <section>
      <h2 className="text-xl font-bold">Backup</h2>
      <div className={cn(panel, "mt-4 flex flex-wrap items-center gap-4 p-5")}>
        <div className="min-w-0 flex-1 basis-72 text-sm">
          <p className={cn("font-semibold", late && "text-destructive")}>
            {last.error ? "Couldn't check the last backup" : last.data === undefined ? "Checking the last backup…" : last.data ? `Last downloaded on ${formatDay(last.data)}${late ? ". Time for a new one." : ""}` : "No backup has been downloaded yet"}
          </p>
          <p className="mt-1 text-muted-foreground">
            A copy of all accounts, progress and certificates, in case the database is ever lost. Download one every week. It holds learners' personal details, so keep it private.
          </p>
        </div>
        <button type="button" disabled={busy} onClick={download} className={cn(smallButton, "min-h-10")}>
          <Download className="h-4 w-4" aria-hidden="true" /> {busy ? "Preparing…" : "Download a copy now"}
        </button>
      </div>
    </section>
  );
}
