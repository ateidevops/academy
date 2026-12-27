import { useSearchParams } from "react-router-dom";
import ItemBrowser from "@/components/learn/ItemBrowser";
import PageFrame from "@/components/learn/PageFrame";
import { useLearning } from "@/hooks/useLearning";

export default function AllCourses() {
  const { program, courses } = useLearning();
  const [params, setParams] = useSearchParams();

  return (
    <PageFrame title="All courses" intro="Each one ends with a quiz and a certificate you can share.">
      <ItemBrowser
        items={[program, ...courses]}
        searchLabel="Search all courses"
        query={params.get("q") ?? ""}
        onQuery={(q) => setParams(q ? { q } : {}, { replace: true })}
      />
    </PageFrame>
  );
}
