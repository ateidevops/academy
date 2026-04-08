import { WeeklyKPI } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

interface Props {
  kpis: WeeklyKPI[];
  setKpis: (val: WeeklyKPI[] | ((prev: WeeklyKPI[]) => WeeklyKPI[])) => void;
}

export default function KPIView({ kpis, setKpis }: Props) {
  const [form, setForm] = useState({
    weekStart: new Date().toISOString().split("T")[0],
    campaignsRun: "",
    leadsGenerated: "",
    revenueImpact: "",
    improvements: "",
  });

  const addKPI = () => {
    setKpis((prev: WeeklyKPI[]) => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2, 10),
        weekStart: form.weekStart,
        campaignsRun: parseInt(form.campaignsRun) || 0,
        leadsGenerated: parseInt(form.leadsGenerated) || 0,
        revenueImpact: form.revenueImpact,
        improvements: form.improvements,
      },
    ]);
    setForm({ weekStart: "", campaignsRun: "", leadsGenerated: "", revenueImpact: "", improvements: "" });
  };

  const removeKPI = (id: string) => {
    setKpis((prev: WeeklyKPI[]) => prev.filter((k) => k.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Weekly KPI Tracker</h2>
        <p className="text-muted-foreground text-sm mt-1">Track your CMO proof — numbers don't lie</p>
      </div>

      {/* Add KPI form */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h3 className="font-display font-semibold text-sm">Log This Week</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Week Starting</label>
            <Input
              type="date"
              value={form.weekStart}
              onChange={(e) => setForm((p) => ({ ...p, weekStart: e.target.value }))}
              className="bg-secondary border-none text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Campaigns Run</label>
            <Input
              type="number"
              placeholder="0"
              value={form.campaignsRun}
              onChange={(e) => setForm((p) => ({ ...p, campaignsRun: e.target.value }))}
              className="bg-secondary border-none text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Leads Generated</label>
            <Input
              type="number"
              placeholder="0"
              value={form.leadsGenerated}
              onChange={(e) => setForm((p) => ({ ...p, leadsGenerated: e.target.value }))}
              className="bg-secondary border-none text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Revenue Impact</label>
            <Input
              placeholder="e.g. $5,000 attributed"
              value={form.revenueImpact}
              onChange={(e) => setForm((p) => ({ ...p, revenueImpact: e.target.value }))}
              className="bg-secondary border-none text-sm"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">% Improvements & Notes</label>
          <Textarea
            placeholder="What improved this week? What did you learn?"
            value={form.improvements}
            onChange={(e) => setForm((p) => ({ ...p, improvements: e.target.value }))}
            className="bg-secondary border-none text-sm min-h-[80px]"
          />
        </div>
        <Button onClick={addKPI} className="gradient-gold text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Log Week
        </Button>
      </div>

      {/* KPI History */}
      <div className="space-y-3">
        {kpis.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">No weeks logged yet. Start tracking!</p>
        )}
        {[...kpis].reverse().map((kpi) => (
          <div key={kpi.id} className="bg-card border border-border rounded-xl p-5 group">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs text-primary font-medium">Week of {kpi.weekStart}</p>
              </div>
              <button
                onClick={() => removeKPI(kpi.id)}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-3">
              <div>
                <p className="text-xl font-display font-bold">{kpi.campaignsRun}</p>
                <p className="text-[10px] text-muted-foreground">Campaigns</p>
              </div>
              <div>
                <p className="text-xl font-display font-bold">{kpi.leadsGenerated}</p>
                <p className="text-[10px] text-muted-foreground">Leads</p>
              </div>
              <div>
                <p className="text-xl font-display font-bold truncate">{kpi.revenueImpact || "–"}</p>
                <p className="text-[10px] text-muted-foreground">Revenue</p>
              </div>
            </div>
            {kpi.improvements && (
              <p className="text-xs text-secondary-foreground bg-secondary/50 rounded-lg p-3">{kpi.improvements}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
