import { useState } from "react";
import { Bookmark, BookmarkCheck, Check, ListPlus, MoreVertical, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PlaylistDialog from "@/components/learn/PlaylistDialog";
import { toast } from "@/hooks/use-toast";
import { useLibrary } from "@/hooks/useLibrary";
import { cn } from "@/lib/utils";

/** The three-dot menu on every card and on the course page. */
export default function ItemMenu({ id, title, className }: { id: string; title: string; className?: string }) {
  const { saved, playlists, toggleSaved, toggleInPlaylist } = useLibrary();
  const [creating, setCreating] = useState(false);
  const isSaved = saved.includes(id);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Options for ${title}`}
          className={cn("flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-secondary", className)}
        >
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem
            onSelect={() => {
              toggleSaved(id);
              toast({ title: isSaved ? "Removed from Watch later" : "Added to Watch later", description: title });
            }}
          >
            {isSaved ? <BookmarkCheck className="mr-2 h-4 w-4" aria-hidden="true" /> : <Bookmark className="mr-2 h-4 w-4" aria-hidden="true" />}
            {isSaved ? "Remove from Watch later" : "Add to Watch later"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs text-muted-foreground">Playlists</DropdownMenuLabel>
          {playlists.map((p) => {
            const included = p.items.includes(id);
            return (
              <DropdownMenuItem
                key={p.id}
                onSelect={() => {
                  toggleInPlaylist(p.id, id);
                  toast({ title: included ? `Removed from ${p.name}` : `Added to ${p.name}`, description: title });
                }}
              >
                {included ? <Check className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" /> : <ListPlus className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />}
                <span className="truncate">{included ? `Remove from ${p.name}` : p.name}</span>
              </DropdownMenuItem>
            );
          })}
          <DropdownMenuItem onSelect={() => setCreating(true)}>
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> New playlist
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <PlaylistDialog
        open={creating}
        onOpenChange={setCreating}
        preselected={[id]}
        onSaved={(p) => toast({ title: `${p.name} created`, description: "Find it under My playlists." })}
      />
    </>
  );
}
