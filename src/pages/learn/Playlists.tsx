import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import CourseArt from "@/components/learn/CourseArt";
import EmptyState from "@/components/learn/EmptyState";
import { ItemGrid } from "@/components/learn/ItemCard";
import PageFrame from "@/components/learn/PageFrame";
import PlaylistDialog from "@/components/learn/PlaylistDialog";
import { panel, primaryButton, secondaryButton, textLink } from "@/components/learn/styles";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useLearning } from "@/hooks/useLearning";
import { useLibrary } from "@/hooks/useLibrary";
import { formatMinutes } from "@/lib/learningItems";

export function Playlists() {
  const { find } = useLearning();
  const { playlists } = useLibrary();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const createButton = <button type="button" onClick={() => setCreating(true)} className={primaryButton}>Create playlist</button>;

  return (
    <PageFrame title="My playlists" intro="Put courses together in the order you want to take them." action={playlists.length > 0 && createButton}>
      {playlists.length > 0 ? (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {playlists.map((p) => {
            const items = p.items.map(find).filter((i) => i !== undefined);
            const done = items.filter((i) => i.pct >= 100).length;
            return (
              <li key={p.id}>
                <Link to={`/app/playlists/${p.id}`} className={`block overflow-hidden hover:shadow-md ${panel}`}>
                  {items[0] ? <CourseArt id={items[0].id} week={items[0].week} title={items[0].title} className="aspect-[16/9]" /> : <div className="aspect-[16/9] bg-muted" />}
                  <span className="block p-4">
                    <span className="block truncate text-[15px] font-bold">{p.name}</span>
                    <span className="mt-1.5 block text-sm text-muted-foreground">
                      {items.length === 0 ? "Empty" : `${items.length} ${items.length === 1 ? "item" : "items"}, ${done} completed`}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title="Create your first playlist" motif="board">
          <p>Use a playlist to plan a run of courses, for example everything you need before a job interview.</p>
          <div className="mt-5">{createButton}</div>
        </EmptyState>
      )}
      <PlaylistDialog open={creating} onOpenChange={setCreating} onSaved={(p) => navigate(`/app/playlists/${p.id}`)} />
    </PageFrame>
  );
}

export function PlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const { find } = useLearning();
  const { playlists, deletePlaylist } = useLibrary();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const playlist = playlists.find((p) => p.id === id);

  if (!playlist) {
    return (
      <PageFrame title="Playlist not found" intro="It may have been deleted.">
        <Link to="/app/playlists" className={`mt-6 inline-block text-sm ${textLink}`}>See my playlists</Link>
      </PageFrame>
    );
  }

  const items = playlist.items.map(find).filter((i) => i !== undefined);
  const minutes = items.reduce((a, i) => a + i.minutes, 0);

  return (
    <PageFrame
      title={playlist.name}
      intro={
        <>
          <Link to="/app/playlists" className={`mr-4 inline-flex items-center gap-1.5 ${textLink}`}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> My playlists</Link>
          {items.length > 0 && `${items.length} ${items.length === 1 ? "item" : "items"}, ${formatMinutes(minutes)}`}
        </>
      }
      action={
        <div className="flex gap-3">
          <button type="button" onClick={() => setEditing(true)} className={secondaryButton}><Pencil className="h-4 w-4" aria-hidden="true" /> Edit</button>
          <AlertDialog>
            <AlertDialogTrigger className={secondaryButton}><Trash2 className="h-4 w-4" aria-hidden="true" /> Delete</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {playlist.name}?</AlertDialogTitle>
                <AlertDialogDescription>The playlist is removed for good. Your progress in its courses stays.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    deletePlaylist(playlist.id);
                    navigate("/app/playlists", { replace: true });
                  }}
                >
                  Delete playlist
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      }
    >
      {items.length > 0 ? (
        <div className="mt-8"><ItemGrid items={items} /></div>
      ) : (
        <EmptyState title="This playlist is empty" motif="board">
          <p>Select <strong>Edit</strong> to choose courses, or use the three dots on any course card.</p>
        </EmptyState>
      )}
      <PlaylistDialog open={editing} onOpenChange={setEditing} playlist={playlist} />
    </PageFrame>
  );
}
