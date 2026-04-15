import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { RoadmapItem, WeeklyKPI, PortfolioEntry } from "./store";

export function exportCareerReport(
  roadmap: RoadmapItem[],
  kpis: WeeklyKPI[],
  portfolio: PortfolioEntry[]
) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 18;
  const contentW = pageW - margin * 2;
  let y = 0;

  const gold = [212, 175, 55] as const;
  const dark = [30, 30, 30] as const;
  const gray = [120, 120, 120] as const;
  const white = [255, 255, 255] as const;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
  };

  // ── Cover / Header ──
  doc.setFillColor(...dark);
  doc.rect(0, 0, pageW, 60, "F");
  doc.setFillColor(...gold);
  doc.rect(0, 56, pageW, 4, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.setTextColor(...white);
  doc.text("Career Progress Report", margin, 30);

  doc.setFontSize(11);
  doc.setTextColor(200, 200, 200);
  doc.text("Digital Marketing Specialist → CMO", margin, 42);

  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, margin, 52);

  y = 72;

  // ── Summary Stats ──
  const totalSkills = roadmap.reduce((a, r) => a + r.skills.length, 0);
  const learned = roadmap.reduce((a, r) => a + r.skills.filter((s) => s.completed).length, 0);
  const phasesCompleted = roadmap.filter((r) => r.completed).length;

  const stats = [
    { label: "Skills Mastered", value: `${learned}/${totalSkills}` },
    { label: "Phases Completed", value: `${phasesCompleted}/${roadmap.length}` },
    { label: "KPI Reports", value: `${kpis.length}` },
    { label: "Campaigns Documented", value: `${portfolio.length}` },
  ];

  const boxW = (contentW - 6) / 4;
  stats.forEach((s, i) => {
    const x = margin + i * (boxW + 2);
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(x, y, boxW, 22, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...dark);
    doc.text(s.value, x + boxW / 2, y + 10, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...gray);
    doc.text(s.label, x + boxW / 2, y + 18, { align: "center" });
  });

  y += 32;

  // ── Roadmap Progress ──
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...dark);
  doc.text("Roadmap Progress", margin, y);
  y += 3;

  // Gold underline
  doc.setFillColor(...gold);
  doc.rect(margin, y, 40, 1.2, "F");
  y += 8;

  roadmap.forEach((phase) => {
    ensureSpace(28);
    const done = phase.skills.filter((s) => s.completed).length;
    const pct = phase.skills.length > 0 ? Math.round((done / phase.skills.length) * 100) : 0;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...dark);
    doc.text(`${phase.title}`, margin, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...gray);
    doc.text(`${done}/${phase.skills.length} skills • ${pct}%`, margin + contentW, y, { align: "right" });
    y += 5;

    // Progress bar
    doc.setFillColor(230, 230, 230);
    doc.roundedRect(margin, y, contentW, 4, 2, 2, "F");
    if (pct > 0) {
      doc.setFillColor(...gold);
      doc.roundedRect(margin, y, Math.max(contentW * (pct / 100), 4), 4, 2, 2, "F");
    }
    y += 8;

    // Skills list (completed ones)
    const completedSkills = phase.skills.filter((s) => s.completed);
    if (completedSkills.length > 0) {
      doc.setFontSize(7);
      doc.setTextColor(80, 130, 80);
      const skillNames = completedSkills.map((s) => `✓ ${s.name}`);
      const lines = doc.splitTextToSize(skillNames.join("   •   "), contentW);
      doc.text(lines, margin, y);
      y += lines.length * 3.5 + 2;
    }
    y += 2;
  });

  // ── Portfolio ──
  if (portfolio.length > 0) {
    ensureSpace(20);
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...dark);
    doc.text("Campaign Portfolio", margin, y);
    y += 3;
    doc.setFillColor(...gold);
    doc.rect(margin, y, 40, 1.2, "F");
    y += 8;

    portfolio.forEach((entry) => {
      ensureSpace(50);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(...dark);
      doc.text(entry.title, margin, y);
      y += 5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...gray);
      doc.text(`Client: ${entry.client}  •  Platform: ${entry.platform}  •  Date: ${entry.date}`, margin, y);
      y += 6;

      if (entry.objective) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(...dark);
        doc.text("Objective:", margin, y);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...gray);
        const objLines = doc.splitTextToSize(entry.objective, contentW - 20);
        doc.text(objLines, margin + 20, y);
        y += objLines.length * 3.5 + 2;
      }

      if (entry.results) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(...dark);
        doc.text("Results:", margin, y);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...gray);
        const resLines = doc.splitTextToSize(entry.results, contentW - 20);
        doc.text(resLines, margin + 20, y);
        y += resLines.length * 3.5 + 2;
      }

      // Metrics table
      const m = entry.metrics;
      if (m.impressions || m.clicks || m.conversions || m.roas || m.budget) {
        autoTable(doc, {
          startY: y,
          margin: { left: margin },
          head: [["Impressions", "Clicks", "Conversions", "ROAS", "Budget"]],
          body: [[m.impressions || "–", m.clicks || "–", m.conversions || "–", m.roas || "–", m.budget || "–"]],
          styles: { fontSize: 7, cellPadding: 2 },
          headStyles: { fillColor: [212, 175, 55], textColor: [30, 30, 30], fontStyle: "bold" },
          theme: "grid",
        });
        y = (doc as any).lastAutoTable.finalY + 6;
      }

      if (entry.learnings) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(7);
        doc.setTextColor(100, 100, 100);
        const learnLines = doc.splitTextToSize(`Key Learning: ${entry.learnings}`, contentW);
        doc.text(learnLines, margin, y);
        y += learnLines.length * 3.5 + 4;
      }

      // Divider
      doc.setDrawColor(230, 230, 230);
      doc.line(margin, y, margin + contentW, y);
      y += 6;
    });
  }

  // ── KPI History ──
  if (kpis.length > 0) {
    ensureSpace(30);
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...dark);
    doc.text("Weekly KPI History", margin, y);
    y += 3;
    doc.setFillColor(...gold);
    doc.rect(margin, y, 40, 1.2, "F");
    y += 8;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [["Week", "Campaigns", "Leads", "Revenue Impact", "Improvements"]],
      body: kpis.map((k) => [k.weekStart, `${k.campaignsRun}`, `${k.leadsGenerated}`, k.revenueImpact, k.improvements]),
      styles: { fontSize: 7, cellPadding: 2.5 },
      headStyles: { fillColor: [212, 175, 55], textColor: [30, 30, 30], fontStyle: "bold" },
      columnStyles: { 4: { cellWidth: 50 } },
      theme: "striped",
    });
    y = (doc as any).lastAutoTable.finalY + 10;
  }

  // ── Footer on every page ──
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const pageH = doc.internal.pageSize.getHeight();
    doc.setFontSize(7);
    doc.setTextColor(...gray);
    doc.text("CMO Ascent — Career Progress Report", margin, pageH - 8);
    doc.text(`Page ${i} of ${totalPages}`, pageW - margin, pageH - 8, { align: "right" });
  }

  doc.save("CMO_Ascent_Career_Report.pdf");
}
