import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "@/components/learn/EmptyState";
import ItemBrowser from "@/components/learn/ItemBrowser";
import PageFrame from "@/components/learn/PageFrame";
import PlaylistDialog from "@/components/learn/PlaylistDialog";
import { primaryButton } from "@/components/learn/styles";
import { useLearning } from "@/hooks/useLearning";

export default function MyLearning() {
  const { program, courses } = useLearning();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const started = [program, ...courses].filter((i) => i.started);

  return (
    <PageFrame
      title="My learning"
      intro="Pick up where you left off or review what you've completed."
      action={<button type="button" onClick={() => setCreating(true)} className={primaryButton}>Create playlist</button>}
    >
      {started.length > 0 ? (
        <ItemBrowser items={started} searchLabel="Search My learning" query={query} onQuery={setQuery} startedOnly />
      ) : (
        <EmptyState title="Start your first course" motif="rocket">
          <p>Every course you open shows up here with your progress, so you can stop and come back at any time.</p>
          <Link to="/app/courses" className={`mt-5 ${primaryButton}`}>See all courses</Link>
        </EmptyState>
      )}
      <PlaylistDialog open={creating} onOpenChange={setCreating} onSaved={(p) => navigate(`/app/playlists/${p.id}`)} />
    </PageFrame>
  );
}
