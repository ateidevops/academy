import { useRef } from "react";
import { Download, Upload } from "lucide-react";
import { downloadBackup, importBackupFromFile } from "@/lib/dataManager";
import { toast } from "@/hooks/use-toast";

export default function DataManager() {
  const inputRef = useRef<HTMLInputElement>(null);

  const onImport = async (file: File) => {
    try {
      const count = await importBackupFromFile(file);
      toast({
        title: "Backup restored",
        description: `${count} data section(s) imported. Reloading…`,
      });
      setTimeout(() => window.location.reload(), 800);
    } catch (e) {
      toast({
        title: "Import failed",
        description: e instanceof Error ? e.message : "Invalid file",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={downloadBackup}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:border-primary/40 hover:text-primary transition"
        title="Download a JSON backup of all your data"
      >
        <Download className="w-3.5 h-3.5" />
        Backup
      </button>
      <button
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:border-primary/40 hover:text-primary transition"
        title="Restore from a JSON backup"
      >
        <Upload className="w-3.5 h-3.5" />
        Restore
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImport(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
