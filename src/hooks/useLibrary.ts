import { useCloudState } from "@/hooks/useCloudState";

export interface Playlist {
  id: string;
  name: string;
  /** Learning item ids, in the order they were added. */
  items: string[];
  createdAt: string;
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** The learner's saved list and playlists. Both follow their account to other devices. */
export function useLibrary() {
  const [saved, setSaved] = useCloudState<string[]>("cmo-watch-later", []);
  const [playlists, setPlaylists] = useCloudState<Playlist[]>("cmo-playlists", []);

  const change = (id: string, fn: (p: Playlist) => Playlist) => setPlaylists((prev) => prev.map((p) => (p.id === id ? fn(p) : p)));

  return {
    saved,
    playlists,
    toggleSaved: (itemId: string) => setSaved((prev) => toggle(prev, itemId)),
    toggleInPlaylist: (playlistId: string, itemId: string) => change(playlistId, (p) => ({ ...p, items: toggle(p.items, itemId) })),
    createPlaylist: (name: string, items: string[]) => {
      const playlist: Playlist = { id: crypto.randomUUID(), name, items, createdAt: new Date().toISOString() };
      setPlaylists((prev) => [playlist, ...prev]);
      return playlist;
    },
    updatePlaylist: (id: string, fields: Pick<Playlist, "name" | "items">) => change(id, (p) => ({ ...p, ...fields })),
    deletePlaylist: (id: string) => setPlaylists((prev) => prev.filter((p) => p.id !== id)),
  };
}
