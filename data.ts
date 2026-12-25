export const APP_NAME = "NOVA·12";
export const APP_FULL_NAME = "NOVA·12 — KSEEB Class 12 Exam Prep Hub";
export const APP_TAGLINE = "Your orbit around the Karnataka State Board — engineered for top scores.";
export const FOOTER_TEXT = `© 2025 ${APP_NAME}. All Rights Reserved.`;
export const DEFAULT_EXAM_DATE = "2026-03-02"; // KSEEB PUC-II board exams, March 2026

export type BranchId = "models" | "pyqs";

export interface Branch {
  id: BranchId;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  hash: string;
}

export const BRANCHES: Record<BranchId, Branch> = {
  models: {
    id: "models",
    title: "Model Question Papers",
    shortTitle: "Model QPs",
    tagline: "Freshly blueprinted practice sets",
    description:
      "Board-pattern model sets designed against the latest KSEEB blueprint. Practice full-syllabus papers under real exam conditions before the big day.",
    hash: "#/models",
  },
  pyqs: {
    id: "pyqs",
    title: "Previous Year Questions",
    shortTitle: "PYQs",
    tagline: "A decade of real board papers",
    description:
      "Every real KSEEB board paper from 2015 to 2024, year by year. Spot repeating patterns, understand the examiner's mind, and revise what actually matters.",
    hash: "#/pyqs",
  },
};

export interface Subject {
  id: string;
  name: string;
  stream: string;
  accent: string; // hex accent color
  accentSoft: string; // rgba soft variant
  description: string;
  chapters: number;
  paperCode: string;
}

export const SUBJECTS: Subject[] = [
  {
    id: "physics",
    name: "Physics",
    stream: "Science",
    accent: "#22d3ee",
    accentSoft: "rgba(34, 211, 238, 0.14)",
    description:
      "Mechanics to modern physics — derivations, numericals and the famous 5-mark long-answer questions.",
    chapters: 15,
    paperCode: "PHY",
  },
  {
    id: "chemistry",
    name: "Chemistry",
    stream: "Science",
    accent: "#fbbf24",
    accentSoft: "rgba(251, 191, 36, 0.14)",
    description:
      "Physical, organic and inorganic — named reactions, numericals and structural questions with board weightage.",
    chapters: 16,
    paperCode: "CHE",
  },
  {
    id: "mathematics",
    name: "Mathematics",
    stream: "Science",
    accent: "#fb7185",
    accentSoft: "rgba(251, 113, 133, 0.14)",
    description:
      "Calculus, algebra, vectors and probability — the 80-mark paper where every step earns you marks.",
    chapters: 13,
    paperCode: "MAT",
  },
  {
    id: "computerscience",
    name: "Computer Science",
    stream: "Science",
    accent: "#34d399",
    accentSoft: "rgba(52, 211, 153, 0.14)",
    description:
      "C++ / Java, data structures, SQL and logic building — theory plus programs with expected outputs.",
    chapters: 14,
    paperCode: "CSC",
  },
  {
    id: "kannada",
    name: "Kannada",
    stream: "Language",
    accent: "#fb923c",
    accentSoft: "rgba(251, 146, 60, 0.14)",
    description:
      "Prose, poetry and grammar — summarised lessons, poetic extracts and the decisive essay section.",
    chapters: 12,
    paperCode: "KAN",
  },
  {
    id: "english",
    name: "English",
    stream: "Language",
    accent: "#a78bfa",
    accentSoft: "rgba(167, 139, 250, 0.14)",
    description:
      "Prose, poetry, comprehension and composition — passage-based questions and precise-writing practice.",
    chapters: 12,
    paperCode: "ENG",
  },
];

export const SUBJECT_MAP: Record<string, Subject> = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, s])
);

export interface Paper {
  id: string;
  branch: BranchId;
  subjectId: string;
  title: string;
  meta: string;
  year: number;
  marks: number;
  duration: string;
  code: string;
  tags: string[];
}

const MODEL_SET_META: Array<{ set: number; note: string; tags: string[] }> = [
  { set: 1, note: "Full Syllabus", tags: ["Full Syllabus", "Blueprint 2025-26", "Moderate"] },
  { set: 2, note: "Full Syllabus · Alternate Blueprint", tags: ["Full Syllabus", "Alternate Blueprint", "Moderate"] },
  { set: 3, note: "Full Syllabus · Tough Variant", tags: ["Full Syllabus", "Challenging"] },
  { set: 4, note: "Quick Revision · Half Length", tags: ["Half Paper", "40 Marks", "Revision"] },
];

const MODEL_DURATIONS: Record<number, string> = { 1: "3h 15m", 2: "3h 15m", 3: "3h 15m", 4: "1h 30m" };
const MODEL_MARKS: Record<number, number> = { 1: 80, 2: 80, 3: 80, 4: 40 };

function buildModelPapers(subject: Subject): Paper[] {
  return MODEL_SET_META.map((m) => ({
    id: `paper:${subject.id}:models:${m.set}`,
    branch: "models",
    subjectId: subject.id,
    title: `${subject.name} Model Question Paper — Set ${m.set}`,
    meta: `Set ${m.set} · ${m.note}`,
    year: 2026,
    marks: MODEL_MARKS[m.set],
    duration: MODEL_DURATIONS[m.set],
    code: `K12-${subject.paperCode}-MQP-${String(m.set).padStart(2, "0")}`,
    tags: m.tags,
  }));
}

function buildPyqPapers(subject: Subject): Paper[] {
  const years: Array<{ y: number; note?: string }> = [];
  for (let y = 2024; y >= 2015; y--) {
    const note =
      y === 2020
        ? "Board exam cancelled — valuation scheme released"
        : y === 2021
          ? "Held Sep 2021 (delayed session)"
          : undefined;
    years.push({ y, note });
  }
  return years.map((entry) => ({
    id: `paper:${subject.id}:pyqs:${entry.y}`,
    branch: "pyqs",
    subjectId: subject.id,
    title: `KSEEB ${subject.name} Board Paper — ${entry.y}`,
    meta: entry.note ?? `March ${entry.y} session`,
    year: entry.y,
    marks: 80,
    duration: "3h 15m",
    code: `K12-${subject.paperCode}-PYQ-${entry.y}`,
    tags: [entry.note ? "Special Session" : "Regular Session", "Actual Board Paper", "With Key"],
  }));
}

const PAPER_CACHE: Record<string, Paper[]> = {};

export function getPapers(branch: BranchId, subjectId: string): Paper[] {
  const key = `${branch}/${subjectId}`;
  if (!PAPER_CACHE[key]) {
    const subject = SUBJECT_MAP[subjectId];
    if (!subject) return [];
    PAPER_CACHE[key] =
      branch === "models" ? buildModelPapers(subject) : buildPyqPapers(subject);
  }
  return PAPER_CACHE[key];
}

export function getAllPapers(): Paper[] {
  return SUBJECTS.flatMap((s) => [...getPapers("models", s.id), ...getPapers("pyqs", s.id)]);
}

export function findPaper(id: string): Paper | undefined {
  return getAllPapers().find((p) => p.id === id);
}

export const FOCUS_PRESETS = [5, 15, 25, 45, 60];

export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatDurationLong(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}
