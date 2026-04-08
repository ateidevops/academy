import { useState } from "react";
import type { PortfolioEntry } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Image, TrendingUp, BookOpen, Calendar, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  entries: PortfolioEntry[];
  setEntries: (val: PortfolioEntry[] | ((prev: PortfolioEntry[]) => PortfolioEntry[])) => void;
}

const EMPTY_FORM = {
  title: "",
  client: "",
  date: "",
  platform: "",
  objective: "",
  strategy: "",
  results: "",
  metrics: { impressions: "", clicks: "", conversions: "", roas: "", budget: "" },
  learnings: "",
  screenshots: [] as string[],
};

export default function PortfolioView({ entries, setEntries }: Props) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [screenshotUrl, setScreenshotUrl] = useState("");

  const addEntry = () => {
    if (!form.title.trim()) return;
    const entry: PortfolioEntry = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      ...form,
      createdAt: new Date().toISOString(),
    };
    setEntries((prev) => [entry, ...prev]);
    setForm(EMPTY_FORM);
    setOpen(false);
  };

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const addScreenshot = () => {
    if (!screenshotUrl.trim()) return;
    setForm((f) => ({ ...f, screenshots: [...f.screenshots, screenshotUrl.trim()] }));
    setScreenshotUrl("");
  };

  const removeScreenshot = (idx: number) => {
    setForm((f) => ({ ...f, screenshots: f.screenshots.filter((_, i) => i !== idx) }));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gradient-gold">Campaign Portfolio</h2>
          <p className="text-muted-foreground text-sm mt-1">Document your campaigns — build your CMO proof</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 gradient-gold text-primary-foreground font-semibold">
              <Plus className="w-4 h-4" /> Add Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-gradient-gold">Document a Campaign</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Campaign Title *</label>
                  <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Summer Sale Meta Ads" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Client / Company</label>
                  <Input value={form.client} onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))} placeholder="e.g. Jade Empire" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Date</label>
                  <Input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Platform</label>
                  <Input value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} placeholder="e.g. Meta Ads, Google Ads" />
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Objective</label>
                <Textarea value={form.objective} onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))} placeholder="What was the goal of this campaign?" rows={2} />
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Strategy & Execution</label>
                <Textarea value={form.strategy} onChange={(e) => setForm((f) => ({ ...f, strategy: e.target.value }))} placeholder="What did you do? Targeting, creatives, copy..." rows={3} />
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Results</label>
                <Textarea value={form.results} onChange={(e) => setForm((f) => ({ ...f, results: e.target.value }))} placeholder="What happened? Key outcomes..." rows={2} />
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block font-medium">Key Metrics</label>
                <div className="grid grid-cols-3 gap-2">
                  <Input placeholder="Impressions" value={form.metrics.impressions} onChange={(e) => setForm((f) => ({ ...f, metrics: { ...f.metrics, impressions: e.target.value } }))} />
                  <Input placeholder="Clicks" value={form.metrics.clicks} onChange={(e) => setForm((f) => ({ ...f, metrics: { ...f.metrics, clicks: e.target.value } }))} />
                  <Input placeholder="Conversions" value={form.metrics.conversions} onChange={(e) => setForm((f) => ({ ...f, metrics: { ...f.metrics, conversions: e.target.value } }))} />
                  <Input placeholder="ROAS" value={form.metrics.roas} onChange={(e) => setForm((f) => ({ ...f, metrics: { ...f.metrics, roas: e.target.value } }))} />
                  <Input placeholder="Budget" value={form.metrics.budget} onChange={(e) => setForm((f) => ({ ...f, metrics: { ...f.metrics, budget: e.target.value } }))} />
                </div>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Key Learnings</label>
                <Textarea value={form.learnings} onChange={(e) => setForm((f) => ({ ...f, learnings: e.target.value }))} placeholder="What did you learn? What would you do differently?" rows={3} />
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Screenshots (paste image URLs)</label>
                <div className="flex gap-2">
                  <Input value={screenshotUrl} onChange={(e) => setScreenshotUrl(e.target.value)} placeholder="https://i.imgur.com/..." onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addScreenshot())} />
                  <Button type="button" variant="outline" size="sm" onClick={addScreenshot}><Image className="w-4 h-4" /></Button>
                </div>
                {form.screenshots.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {form.screenshots.map((url, i) => (
                      <div key={i} className="relative group">
                        <img src={url} alt={`Screenshot ${i + 1}`} className="w-20 h-20 object-cover rounded-md border border-border" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
                        <button onClick={() => removeScreenshot(i)} className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-4 h-4 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button onClick={addEntry} className="w-full gradient-gold text-primary-foreground font-semibold" disabled={!form.title.trim()}>
                Save Campaign
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {entries.length === 0 ? (
        <Card className="border-dashed border-2 border-border">
          <CardContent className="py-16 text-center">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-display font-semibold text-foreground mb-2">No campaigns documented yet</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">Start building your portfolio by documenting the campaigns you work on. Include results and learnings — this becomes your CMO proof.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => {
            const isExpanded = expanded === entry.id;
            const hasMetrics = Object.values(entry.metrics).some((v) => v);
            return (
              <Card key={entry.id} className="overflow-hidden hover:glow-gold transition-shadow">
                <CardHeader className="pb-2 cursor-pointer" onClick={() => setExpanded(isExpanded ? null : entry.id)}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <CardTitle className="text-lg">{entry.title}</CardTitle>
                        {entry.platform && <Badge variant="secondary" className="text-xs">{entry.platform}</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        {entry.client && <span>{entry.client}</span>}
                        {entry.date && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{entry.date}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={(e) => { e.stopPropagation(); removeEntry(entry.id); }} className="text-muted-foreground hover:text-destructive transition-colors p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </div>
                  </div>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="space-y-4 pt-2">
                    {entry.objective && (
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Objective</h4>
                        <p className="text-sm text-foreground">{entry.objective}</p>
                      </div>
                    )}

                    {entry.strategy && (
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Strategy & Execution</h4>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{entry.strategy}</p>
                      </div>
                    )}

                    {entry.results && (
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Results</h4>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{entry.results}</p>
                      </div>
                    )}

                    {hasMetrics && (
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Key Metrics</h4>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                          {entry.metrics.impressions && <div className="bg-secondary rounded-lg p-2 text-center"><div className="text-xs text-muted-foreground">Impressions</div><div className="text-sm font-semibold text-foreground">{entry.metrics.impressions}</div></div>}
                          {entry.metrics.clicks && <div className="bg-secondary rounded-lg p-2 text-center"><div className="text-xs text-muted-foreground">Clicks</div><div className="text-sm font-semibold text-foreground">{entry.metrics.clicks}</div></div>}
                          {entry.metrics.conversions && <div className="bg-secondary rounded-lg p-2 text-center"><div className="text-xs text-muted-foreground">Conversions</div><div className="text-sm font-semibold text-foreground">{entry.metrics.conversions}</div></div>}
                          {entry.metrics.roas && <div className="bg-secondary rounded-lg p-2 text-center"><div className="text-xs text-muted-foreground">ROAS</div><div className="text-sm font-semibold text-foreground">{entry.metrics.roas}</div></div>}
                          {entry.metrics.budget && <div className="bg-secondary rounded-lg p-2 text-center"><div className="text-xs text-muted-foreground">Budget</div><div className="text-sm font-semibold text-foreground">{entry.metrics.budget}</div></div>}
                        </div>
                      </div>
                    )}

                    {entry.learnings && (
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1"><BookOpen className="w-3 h-3" /> Key Learnings</h4>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{entry.learnings}</p>
                      </div>
                    )}

                    {entry.screenshots.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Screenshots</h4>
                        <div className="flex flex-wrap gap-2">
                          {entry.screenshots.map((url, i) => (
                            <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="relative group">
                              <img src={url} alt={`Campaign screenshot ${i + 1}`} className="w-32 h-24 object-cover rounded-lg border border-border" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                <ExternalLink className="w-4 h-4 text-white" />
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
