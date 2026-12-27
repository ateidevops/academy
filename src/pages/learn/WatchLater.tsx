import { Link } from "react-router-dom";
import EmptyState from "@/components/learn/EmptyState";
import { ItemGrid } from "@/components/learn/ItemCard";
import PageFrame from "@/components/learn/PageFrame";
import { primaryButton } from "@/components/learn/styles";
import { useLearning } from "@/hooks/useLearning";
import { useLibrary } from "@/hooks/useLibrary";

export default function WatchLater() {
  const { find } = useLearning();
  const { saved } = useLibrary();
  const items = saved.map(find).filter((i) => i !== undefined).reverse();

  return (
    <PageFrame title="Watch later" intro="Not quite ready to get started? Save any course or exercise to come back to.">
      {items.length > 0 ? (
        <div className="mt-8"><ItemGrid items={items} /></div>
      ) : (
        <EmptyState title="Save something for later" motif="board">
          <p>There's nothing here yet. To save something:</p>
          <ol className="mt-2 list-decimal pl-6">
            <li>Find the course or exercise you want.</li>
            <li>Select the <strong>three dots</strong> on its card.</li>
            <li>Select <strong>Add to Watch later</strong>.</li>
          </ol>
          <Link to="/app/courses" className={`mt-5 ${primaryButton}`}>See all courses</Link>
        </EmptyState>
      )}
    </PageFrame>
  );
}
