import { useState, useEffect, useMemo, useSyncExternalStore } from "react";
import { accountGeneration, onAccountChange } from "@/lib/accountData";

// Calculate consecutive days with all daily tasks completed (ending yesterday or today)
export function calcStreak(checks: DailyCheckItem[]): number {
  if (checks.length === 0) return 0;

  // Group by date
  const byDate = new Map<string, DailyCheckItem[]>();
  checks.forEach((c) => {
    const list = byDate.get(c.date) || [];
    list.push(c);
    byDate.set(c.date, list);
  });

  // Walk backwards from today
  let streak = 0;
  const d = new Date();
  for (let i = 0; i < 365; i++) {
    const dateStr = d.toISOString().split("T")[0];
    const dayTasks = byDate.get(dateStr);
    if (!dayTasks || dayTasks.length === 0) {
      // If today and no tasks yet, skip to yesterday
      if (i === 0) { d.setDate(d.getDate() - 1); continue; }
      break;
    }
    if (dayTasks.every((t) => t.completed)) {
      streak++;
    } else {
      // If today is incomplete, skip (still in progress); otherwise break
      if (i === 0) { d.setDate(d.getDate() - 1); continue; }
      break;
    }
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// Overall completion rate across all daily tasks ever logged (0-100)
export function calcCompletionRate(checks: DailyCheckItem[]): number {
  if (checks.length === 0) return 0;
  const done = checks.filter((c) => c.completed).length;
  return Math.round((done / checks.length) * 100);
}

export interface DaySummary {
  date: string;      // YYYY-MM-DD
  label: string;     // Mon, Tue...
  done: number;
  total: number;
  pct: number;
}

export interface WeeklySummary {
  days: DaySummary[];
  totalDone: number;
  totalTasks: number;
  completionRate: number; // 0-100 over the 7-day window
  perfectDays: number;    // days where all tasks completed
  activeDays: number;     // days with at least one task
}

// Rolling 7-day summary ending today
export function calcWeeklySummary(checks: DailyCheckItem[]): WeeklySummary {
  const byDate = new Map<string, DailyCheckItem[]>();
  checks.forEach((c) => {
    const list = byDate.get(c.date) || [];
    list.push(c);
    byDate.set(c.date, list);
  });

  const days: DaySummary[] = [];
  const d = new Date();
  d.setDate(d.getDate() - 6);
  for (let i = 0; i < 7; i++) {
    const date = d.toISOString().split("T")[0];
    const dayTasks = byDate.get(date) || [];
    const done = dayTasks.filter((t) => t.completed).length;
    const total = dayTasks.length;
    days.push({
      date,
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    });
    d.setDate(d.getDate() + 1);
  }

  const totalDone = days.reduce((a, x) => a + x.done, 0);
  const totalTasks = days.reduce((a, x) => a + x.total, 0);
  return {
    days,
    totalDone,
    totalTasks,
    completionRate: totalTasks > 0 ? Math.round((totalDone / totalTasks) * 100) : 0,
    perfectDays: days.filter((x) => x.total > 0 && x.done === x.total).length,
    activeDays: days.filter((x) => x.total > 0).length,
  };
}

// Simple localStorage-backed state
export function useLocalState<T>(key: string, initial: T): [T, (val: T | ((prev: T) => T)) => void] {
  const read = (): T => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initial;
    } catch {
      return initial;
    }
  };
  const [state, setState] = useState<T>(read);

  // When another account opens while this page is showing, start again from that account's data.
  const account = useSyncExternalStore(onAccountChange, accountGeneration);
  const [readFor, setReadFor] = useState(account);
  if (readFor !== account) {
    setReadFor(account);
    setState(read());
  }

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  return [state, setState];
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  category: "learning" | "execution" | "portfolio" | "networking" | "personal";
  completed: boolean;
}

export interface RoadmapItem {
  id: string;
  phase: string;
  title: string;
  description: string;
  completed: boolean;
  skills: { name: string; completed: boolean }[];
}

export interface WeeklyKPI {
  id: string;
  weekStart: string;
  campaignsRun: number;
  leadsGenerated: number;
  revenueImpact: string;
  improvements: string;
}

export interface PortfolioEntry {
  id: string;
  title: string;
  client: string;
  date: string;
  platform: string;
  objective: string;
  strategy: string;
  results: string;
  metrics: { impressions: string; clicks: string; conversions: string; roas: string; budget: string };
  learnings: string;
  screenshots: string[];
  createdAt: string;
}

export interface DailyCheckItem {
  id: string;
  date: string;
  section: "morning" | "work" | "midday" | "evening";
  text: string;
  completed: boolean;
}

export const ROADMAP_DATA: RoadmapItem[] = [
  {
    id: "1",
    phase: "Phase 1: Foundation (0–3 Months)",
    title: "Digital Marketing Fundamentals",
    description: "Master the core building blocks",
    completed: false,
    skills: [
      { name: "Meta Ads (Facebook & Instagram)", completed: false },
      { name: "Google Ads (Search & Display)", completed: false },
      { name: "SEO Basics & Keyword Research", completed: false },
      { name: "Content Marketing & Copywriting", completed: false },
      { name: "Social Media Strategy", completed: false },
      { name: "Email Marketing Fundamentals", completed: false },
      { name: "Google Analytics & Data Studio", completed: false },
      { name: "Marketing Funnels & Lead Gen", completed: false },
    ],
  },
  {
    id: "2",
    phase: "Phase 2: Intermediate (3–6 Months)",
    title: "Campaign Management & Optimization",
    description: "Run, test, and optimize like a pro",
    completed: false,
    skills: [
      { name: "A/B Testing & CRO", completed: false },
      { name: "Advanced Audience Targeting", completed: false },
      { name: "Retargeting & Remarketing", completed: false },
      { name: "Marketing Automation Tools", completed: false },
      { name: "Budget Management & ROAS", completed: false },
      { name: "Influencer Marketing", completed: false },
      { name: "Video Marketing & YouTube Ads", completed: false },
      { name: "Landing Page Optimization", completed: false },
    ],
  },
  {
    id: "3",
    phase: "Phase 3: Advanced (6–12 Months)",
    title: "Marketing Manager Level",
    description: "Lead teams and drive strategy",
    completed: false,
    skills: [
      { name: "Full-Funnel Strategy Design", completed: false },
      { name: "Team Leadership & Management", completed: false },
      { name: "Cross-Channel Campaign Planning", completed: false },
      { name: "Brand Strategy & Positioning", completed: false },
      { name: "Customer Journey Mapping", completed: false },
      { name: "Advanced Analytics & Attribution", completed: false },
      { name: "Stakeholder Reporting & Presentations", completed: false },
      { name: "Growth Hacking Techniques", completed: false },
    ],
  },
  {
    id: "4",
    phase: "Phase 4: Executive (1–2 Years)",
    title: "Head of Marketing / CMO",
    description: "Think like a C-suite executive",
    completed: false,
    skills: [
      { name: "P&L Ownership & Revenue Strategy", completed: false },
      { name: "GTM Strategy & Market Expansion", completed: false },
      { name: "Building & Scaling Marketing Teams", completed: false },
      { name: "Board-Level Reporting", completed: false },
      { name: "Partnerships & BD Strategy", completed: false },
      { name: "AI & Martech Stack Mastery", completed: false },
      { name: "Public Speaking & Thought Leadership", completed: false },
      { name: "Executive Decision Making", completed: false },
    ],
  },
  {
    id: "5",
    phase: "Phase 5: Career Specializations",
    title: "Marketing & Sales Leadership Roles",
    description: "Explore and master skills for key industry roles",
    completed: false,
    skills: [
      { name: "Brand Manager", completed: false },
      { name: "Product Marketing Manager", completed: false },
      { name: "Sales Manager", completed: false },
      { name: "Digital Marketing Manager", completed: false },
      { name: "Growth Marketing Manager", completed: false },
      { name: "Category Manager (E-commerce)", completed: false },
      { name: "Key Account Manager (KAM)", completed: false },
      { name: "Business Development Manager", completed: false },
      { name: "Marketing Analytics Manager", completed: false },
      { name: "CRM Manager", completed: false },
      { name: "Performance Marketing Manager", completed: false },
      { name: "Retail Sales Head", completed: false },
      { name: "Territory Sales Manager", completed: false },
      { name: "Inside Sales Manager (SaaS)", completed: false },
      { name: "Chief Marketing Officer (CMO)", completed: false },
    ],
  },
  {
    id: "6",
    phase: "Phase 6: Certifications & Portfolio (60-Day Plan)",
    title: "Industry-Recognized Certifications",
    description: "Free, employer-valued certifications + hands-on projects",
    completed: false,
    skills: [
      // Week 1-2: Foundation
      { name: "Google – Fundamentals of Digital Marketing", completed: false },
      { name: "HubSpot – Digital Marketing Certification", completed: false },
      { name: "Meta Blueprint – Digital Marketing Associate", completed: false },
      // Week 3: Analytics & Measurement
      { name: "Google Analytics 4 (GA4) Certification", completed: false },
      { name: "Google Ads Search Certification", completed: false },
      { name: "Google Ads Display Certification", completed: false },
      { name: "Google Ads Video Certification", completed: false },
      // Week 4: Paid Ads Specialist
      { name: "Meta Media Buying Professional", completed: false },
      { name: "Meta Media Planning Professional", completed: false },
      // Week 5: Email & Automation
      { name: "HubSpot Email Marketing Certification", completed: false },
      { name: "HubSpot CRM Certification", completed: false },
      { name: "Klaviyo Product Certification", completed: false },
      // Week 6: SEO & Content
      { name: "HubSpot SEO Certification", completed: false },
      { name: "Coursera – Strategy of Content Marketing (UC Davis)", completed: false },
      { name: "Google Search Console Training", completed: false },
      { name: "Semrush SEO Fundamentals (Free)", completed: false },
      // Week 7: AI for Marketing
      { name: "Google AI Essentials", completed: false },
      { name: "Microsoft AI Skills Challenge", completed: false },
      { name: "HubSpot AI for Marketers", completed: false },
      { name: "Adobe Generative AI for Marketing", completed: false },
      // Week 8: Advanced Professional
      { name: "Google Tag Manager Fundamentals", completed: false },
      { name: "LinkedIn Learning – Become a Digital Marketing Specialist", completed: false },
      { name: "edX Digital Marketing", completed: false },
      // Portfolio Projects
      { name: "Project: Complete Meta Ads campaign", completed: false },
      { name: "Project: Google Search Ads campaign", completed: false },
      { name: "Project: Design a landing page", completed: false },
      { name: "Project: SEO audit for a real website", completed: false },
      { name: "Project: 30-day social media content calendar", completed: false },
      { name: "Project: Email automation sequence", completed: false },
      { name: "Project: GA4 dashboard in Looker Studio", completed: false },
      { name: "Project: Monthly digital marketing performance report", completed: false },
      { name: "Project: Digital marketing strategy for a local business", completed: false },
      { name: "Project: Marketing portfolio showcasing your work", completed: false },
      // LinkedIn / CV
      { name: "Optimize LinkedIn profile & CV with certifications", completed: false },
    ],
  },
];
