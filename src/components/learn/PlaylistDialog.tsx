import { useId, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLearning } from "@/hooks/useLearning";
import { useLibrary, type Playlist } from "@/hooks/useLibrary";
import { primaryButton, secondaryButton } from "@/components/learn/styles";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Leave out to create a new playlist. */
  playlist?: Playlist;
  /** Items ticked when the dialog opens. */
  preselected?: string[];
  onSaved?: (playlist: Playlist) => void;
}

export default function PlaylistDialog({ open, onOpenChange, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <PlaylistForm {...rest} close={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

/** Mounted only while the dialog is open, so every opening starts from the playlist as it is now. */
function PlaylistForm({ playlist, preselected = [], onSaved, close }: Omit<Props, "open" | "onOpenChange"> & { close: () => void }) {
  const { program, courses, exercises } = useLearning();
  const { createPlaylist, updatePlaylist } = useLibrary();
  const [name, setName] = useState(playlist?.name ?? "");
  const [items, setItems] = useState(playlist?.items ?? preselected);
  const nameId = useId();
  const choices = [program, ...courses, ...exercises.filter((e) => items.includes(e.id) || playlist?.items.includes(e.id) || preselected.includes(e.id))];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const cleanName = name.trim();
        if (!cleanName) return;
        if (playlist) updatePlaylist(playlist.id, { name: cleanName, items });
        const saved = playlist ? { ...playlist, name: cleanName, items } : createPlaylist(cleanName, items);
        close();
        onSaved?.(saved);
      }}
    >
      <DialogHeader>
        <DialogTitle>{playlist ? "Edit playlist" : "Create playlist"}</DialogTitle>
        <DialogDescription>Group courses you want to take together. Only you can see your playlists.</DialogDescription>
      </DialogHeader>
      <label htmlFor={nameId} className="mt-5 block text-sm font-semibold">Name</label>
      <input
        id={nameId}
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        maxLength={60}
        placeholder="For example, Social media basics"
        className="mt-1.5 h-11 w-full rounded-lg border border-input bg-card px-3 text-sm"
      />
      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">Courses</legend>
        <div className="mt-1.5 max-h-60 overflow-y-auto rounded-lg border border-input">
          {choices.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-3 border-b border-border px-3 py-2.5 text-sm last:border-0 hover:bg-secondary">
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={items.includes(c.id)}
                onChange={(e) => setItems((prev) => (e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id)))}
              />
              {c.title}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={close} className={secondaryButton}>Cancel</button>
        <button type="submit" disabled={!name.trim()} className={primaryButton}>{playlist ? "Save changes" : "Create playlist"}</button>
      </div>
    </form>
  );
}
