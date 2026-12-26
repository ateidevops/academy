import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatIssued } from "@/lib/certificates";

async function loadIssued() {
  const { data, error } = await supabase.from("certificates").select("*").order("issued_at", { ascending: false });
  if (error) throw error;
  return data;
}

/** Every certificate the academy has issued. Reads are allowed by the admin RLS policy. */
export default function AdminCertificatesView() {
  const { data = [], isLoading, error, refetch } = useQuery({ queryKey: ["admin-certificates"], queryFn: loadIssued });
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? data.filter((c) => `${c.recipient_name} ${c.title} ${c.code}`.toLowerCase().includes(q)) : data;

  if (isLoading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading certificates…
      </p>
    );
  }
  if (error) {
    return (
      <div className="rounded-3xl border-2 border-destructive bg-destructive/10 p-6">
        <p className="font-display text-lg font-bold">Couldn't load certificates</p>
        <p className="mt-1 text-sm">Make sure the certificates database update has been applied. Error: {error.message}</p>
        <button type="button" onClick={() => refetch()} className="mt-4 rounded-full bg-card px-5 py-2 text-sm font-semibold pop-sm">Try again</button>
      </div>
    );
  }

  return (
    <section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-xl font-bold">{data.length} issued</h2>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, course or number"
          aria-label="Search certificates"
          className="h-10 w-full rounded-full bg-card px-4 text-sm pop-sm sm:w-72"
        />
      </div>
      {shown.length === 0 ? (
        <p className="mt-6 rounded-3xl border-2 border-dashed border-ink bg-card p-8 text-center text-sm text-muted-foreground">
          {data.length === 0 ? "No certificates have been issued yet." : `Nothing matches "${query}".`}
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-3xl bg-card pop-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b-2 border-ink text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Student</th>
                <th scope="col" className="px-3 py-3 font-semibold">Course</th>
                <th scope="col" className="px-3 py-3 font-semibold">Issued</th>
                <th scope="col" className="px-3 py-3 font-semibold">Number</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3 font-semibold">{c.recipient_name}</td>
                  <td className="px-3 py-3">{c.title}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatIssued(c.issued_at)}</td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <Link to={`/certificate/${c.code}`} className="font-medium text-primary underline">{c.code}</Link>
                    {c.revoked_at && <span className="ml-2 text-xs font-semibold text-destructive">Withdrawn</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
