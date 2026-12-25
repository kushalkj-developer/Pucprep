"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  FileStack,
  Flame,
  History,
  Timer,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  APP_NAME,
  APP_TAGLINE,
  BRANCHES,
  SUBJECTS,
  daysUntil,
  formatDurationLong,
  type BranchId,
} from "../data";
import type { NovaStats } from "../stats";
import { Chip, GlassCard, StaggerItem } from "./shared";
import type { Route } from "../useHashRouter";

interface HomeViewProps {
  stats: NovaStats;
  navigate: (route: Route) => void;
}

interface BranchCardDef {
  branch: BranchId;
  icon: LucideIcon;
  gradient: string;
  glow: string;
  countLabel: string;
}

const BRANCH_CARDS: BranchCardDef[] = [
  {
    branch: "models",
    icon: FileStack,
    gradient: "from-cyan-400 to-violet-500",
    glow: "rgba(34,211,238,0.25)",
    countLabel: `${SUBJECTS.length * 4} curated sets`,
  },
  {
    branch: "pyqs",
    icon: History,
    gradient: "from-fuchsia-400 to-violet-500",
    glow: "rgba(240,171,252,0.22)",
    countLabel: "2015 → 2024 · 10 years",
  },
];

export function HomeView({ stats, navigate }: HomeViewProps) {
  const examDays = daysUntil(stats.examDate);
  const examLabel =
    examDays > 1
      ? `${examDays} days to boards`
      : examDays === 1
        ? "Boards tomorrow"
        : examDays === 0
          ? "Exam day is here"
          : "Board window has begun";

  return (
    <section aria-label="Home">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative mx-auto max-w-3xl text-center"
      >
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-1.5">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
          </span>
          <span className="text-xs font-medium tracking-wide text-cyan-200">
            KSEEB · Class 12 · PUC II Year
          </span>
        </div>

        <h1 className="text-5xl font-black tracking-tight sm:text-7xl">
          <span className="bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(139,92,246,0.35)]">
            {APP_NAME}
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-balance text-base leading-relaxed text-slate-400 sm:text-lg">
          {APP_TAGLINE}
        </p>

        {/* Status chips */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Chip color="#f0abfc" className="border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200">
            <CalendarClock size={12} aria-hidden="true" /> {examLabel}
          </Chip>
          <Chip className="border-white/10 bg-white/5 text-slate-300">
            <Flame size={12} className="text-orange-300" aria-hidden="true" />
            {stats.streak > 0 ? `${stats.streak}-day streak` : "Start your streak today"}
          </Chip>
          <Chip className="border-white/10 bg-white/5 text-slate-300">
            <Timer size={12} className="text-emerald-300" aria-hidden="true" />
            {stats.focusSeconds > 0
              ? `${formatDurationLong(stats.focusSeconds)} focused`
              : "0 focused minutes"}
          </Chip>
          <Chip className="hidden border-white/10 bg-white/5 text-slate-300 sm:inline-flex">
            {SUBJECTS.length} subjects · {SUBJECTS.length * 14} papers
          </Chip>
        </div>
      </motion.div>

      {/* Branch cards */}
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {BRANCH_CARDS.map((card, i) => {
          const meta = BRANCHES[card.branch];
          const Icon = card.icon;
          return (
            <StaggerItem key={card.branch} index={i}>
              <motion.button
                type="button"
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                onClick={() => navigate({ view: "branch", branch: card.branch })}
                aria-label={`Open ${meta.title} branch`}
                className="group relative block w-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-left shadow-[0_10px_40px_rgba(2,6,23,0.6)] backdrop-blur-xl transition-colors hover:border-white/25 sm:p-8"
              >
                {/* hover glow */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-24 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{ background: `radial-gradient(circle at 30% 20%, ${card.glow}, transparent 60%)` }}
                />
                <div className="relative">
                  <div
                    className={`mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.gradient} text-[#05070f] shadow-lg`}
                  >
                    <Icon size={24} strokeWidth={2.2} aria-hidden="true" />
                  </div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-slate-500">
                    Branch 0{i + 1} · {card.countLabel}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">{meta.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{meta.description}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 transition-all group-hover:gap-3">
                    Enter branch
                    <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </div>
              </motion.button>
            </StaggerItem>
          );
        })}
      </div>

      {/* Secondary CTAs */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {(
          [
            {
              view: { view: "timer" } as Route,
              icon: Timer,
              title: "Focus Timer",
              desc: "Pomodoro-style deep-work sessions that pause the moment you drift away.",
              accent: "#34d399",
            },
            {
              view: { view: "stats" } as Route,
              icon: BarChart3,
              title: "Study Stats",
              desc: "Streaks, subject visits, papers opened and focused minutes at a glance.",
              accent: "#a78bfa",
            },
          ] as Array<{ view: Route; icon: LucideIcon; title: string; desc: string; accent: string }>
        ).map((cta, i) => (
          <StaggerItem key={cta.title} index={i + 2}>
            <motion.button
              type="button"
              whileHover={{ y: -4 }}
              onClick={() => navigate(cta.view)}
              aria-label={`Open ${cta.title}`}
              className="group block w-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left backdrop-blur-xl transition-colors hover:border-white/25"
            >
              <div className="flex items-start gap-4">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${cta.accent}1f`, color: cta.accent }}
                >
                  <cta.icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">{cta.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{cta.desc}</p>
                </div>
                <ArrowRight
                  size={16}
                  className="ml-auto shrink-0 self-center text-slate-600 transition-all group-hover:translate-x-1 group-hover:text-slate-300"
                  aria-hidden="true"
                />
              </div>
            </motion.button>
          </StaggerItem>
        ))}
      </div>

      {/* Landing footer flourish */}
      <GlassCard className="mt-10 hidden items-center justify-between gap-4 p-5 md:flex">
        <p className="text-sm text-slate-400">
          <span className="font-semibold text-slate-200">Tip:</span> press{" "}
          <kbd className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-xs text-slate-200">
            Ctrl K
          </kbd>{" "}
          to open the command palette and jump anywhere instantly.
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: "about" })}
          className="shrink-0 text-sm font-medium text-cyan-300 transition-colors hover:text-cyan-200"
        >
          About the hub →
        </button>
      </GlassCard>
    </section>
  );
}
