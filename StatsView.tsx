"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CalendarClock,
  Eye,
  FileStack,
  Flame,
  Timer,
  Trash2,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SUBJECTS, daysUntil, formatDurationLong } from "../data";
import {
  loadStats,
  resetStats,
  setExamDate,
  todayKey,
  type NovaStats,
} from "../stats";
import { getSubjectIcon } from "../subjectIcons";
import { Chip, GlassCard, StaggerItem, ViewHeader } from "./shared";

interface StatsViewProps {
  stats: NovaStats;
  onStatsChange: (stats: NovaStats) => void;
}

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function lastNDays(n: number): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(todayKey(d));
  }
  return days;
}

export function StatsView({ stats, onStatsChange }: StatsViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const subjectsVisited = Object.values(stats.subjectVisits).filter((v) => v > 0).length;
  const maxSubjectVisits = Math.max(1, ...Object.values(stats.subjectVisits));

  const focusWeek = useMemo(() => {
    const keys = lastNDays(7);
    return keys.map((key) => {
      const d = new Date(`${key}T00:00:00`);
      return { key, seconds: stats.focusLog[key] ?? 0, weekday: WEEKDAY[d.getDay()], isToday: key === todayKey() };
    });
  }, [stats.focusLog]);
  const maxFocusSeconds = Math.max(60, ...focusWeek.map((d) => d.seconds));

  const examDays = daysUntil(stats.examDate);

  const handleDateChange = (value: string) => {
    if (!value) return;
    if (daysUntil(value) < 0) {
      toast.error("That date is in the past", { description: "Pick a future exam date." });
      return;
    }
    setExamDate(value);
    onStatsChange(loadStats());
    toast.success("Exam date saved", { description: `Countdown now targets ${value}.` });
  };

  const handleReset = () => {
    resetStats();
    onStatsChange(loadStats());
    setConfirmOpen(false);
    toast.info("Study stats cleared", { description: "A fresh orbit begins today." });
  };

  return (
    <section aria-label="Study stats">
      <ViewHeader
        eyebrow="Telemetry"
        title="Study Stats"
        subtitle="Your progress dashboard — focus time, streaks, papers opened and exam countdown, all stored locally on this device."
        accent="#a78bfa"
      />

      {/* Exam countdown */}
      <StaggerItem index={0}>
        <GlassCard className="mb-6 overflow-hidden p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-fuchsia-300">
                <CalendarClock size={14} aria-hidden="true" /> Board exam countdown
              </p>
              <p className="mt-2 text-4xl font-black tracking-tight text-white sm:text-5xl">
                {examDays > 0 ? (
                  <>
                    <span className="bg-gradient-to-r from-fuchsia-300 to-violet-300 bg-clip-text text-transparent">
                      {examDays}
                    </span>{" "}
                    <span className="text-xl font-bold text-slate-400 sm:text-2xl">days to go</span>
                  </>
                ) : (
                  <span className="bg-gradient-to-r from-fuchsia-300 to-violet-300 bg-clip-text text-transparent">
                    The board window is here — all the best!
                  </span>
                )}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                KSEEB PUC-II exams · target date{" "}
                <span className="font-mono text-slate-300">{stats.examDate}</span>
              </p>
            </div>
            <div className="shrink-0">
              <label htmlFor="exam-date" className="mb-1.5 block text-xs font-medium text-slate-400">
                Set your own exam date
              </label>
              <input
                id="exam-date"
                type="date"
                value={stats.examDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-slate-200 outline-none backdrop-blur transition-colors [color-scheme:dark] focus:border-fuchsia-400/50 focus:ring-2 focus:ring-fuchsia-400/20 sm:w-52"
              />
            </div>
          </div>
        </GlassCard>
      </StaggerItem>

      {/* KPI grid */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {(
          [
            { label: "Focused time", value: formatDurationLong(stats.focusSeconds), icon: Zap, accent: "#34d399" },
            { label: "Sessions", value: String(stats.focusSessions), icon: Timer, accent: "#22d3ee" },
            { label: "Focus breaks", value: String(stats.focusBreaks), icon: AlertTriangle, accent: "#fbbf24" },
            { label: "Papers opened", value: String(stats.papersOpened), icon: FileStack, accent: "#f0abfc" },
            { label: "Streak", value: `${stats.streak}d`, icon: Flame, accent: "#fb923c" },
            { label: "Subjects visited", value: `${subjectsVisited}/6`, icon: Eye, accent: "#a78bfa" },
          ] as const
        ).map((kpi, i) => (
          <StaggerItem key={kpi.label} index={i + 1}>
            <GlassCard className="h-full p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <kpi.icon size={13} style={{ color: kpi.accent }} aria-hidden="true" />
                {kpi.label}
              </p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums text-white">{kpi.value}</p>
            </GlassCard>
          </StaggerItem>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Subject visits */}
        <StaggerItem index={7}>
          <GlassCard className="h-full p-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">
              Subject visits
            </h2>
            <div className="mt-4 space-y-3">
              {SUBJECTS.map((s) => {
                const visits = stats.subjectVisits[s.id] ?? 0;
                const Icon = getSubjectIcon(s.id);
                return (
                  <div key={s.id} className="flex items-center gap-3">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: s.accentSoft, color: s.accent }}
                      aria-hidden="true"
                    >
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-300">{s.name}</span>
                        <span className="tabular-nums text-slate-500">{visits}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(visits / maxSubjectVisits) * 100}%` }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ background: `linear-gradient(90deg, ${s.accent}88, ${s.accent})` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {subjectsVisited === 0 && (
              <p className="mt-4 text-xs text-slate-600">
                Visit subject pages from a branch to populate this chart.
              </p>
            )}
          </GlassCard>
        </StaggerItem>

        {/* Focus week */}
        <StaggerItem index={8}>
          <GlassCard className="flex h-full flex-col p-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">
              Focus minutes · last 7 days
            </h2>
            <div className="mt-6 flex flex-1 items-end justify-between gap-2 sm:gap-3">
              {focusWeek.map((day) => {
                const pct = Math.max(4, (day.seconds / maxFocusSeconds) * 100);
                return (
                  <div key={day.key} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-[10px] font-medium tabular-nums text-slate-500">
                      {day.seconds > 0 ? formatDurationLong(day.seconds) : ""}
                    </span>
                    <motion.div
                      initial={{ height: 4 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className={`w-full max-w-[38px] rounded-t-lg ${
                        day.isToday
                          ? "bg-gradient-to-t from-cyan-400/60 to-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.35)]"
                          : "bg-gradient-to-t from-violet-500/50 to-fuchsia-400/80"
                      }`}
                      style={{ minHeight: 6 }}
                      role="img"
                      aria-label={`${day.weekday}: ${formatDurationLong(day.seconds)} focused`}
                    />
                    <span
                      className={`text-[10px] font-semibold ${
                        day.isToday ? "text-emerald-300" : "text-slate-500"
                      }`}
                    >
                      {day.isToday ? "Today" : day.weekday}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <Chip className="border-white/10 bg-white/5 text-slate-400">
                Streak: {stats.streak > 0 ? `${stats.streak} day${stats.streak > 1 ? "s" : ""} in a row` : "—"}
              </Chip>
              <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/25 bg-red-400/10 px-3 py-1.5 text-xs font-semibold text-red-300 transition-colors hover:bg-red-400/20"
                  >
                    <Trash2 size={13} aria-hidden="true" /> Reset all stats
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="border-white/15 bg-[#0b1020]/95">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset all study stats?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This clears focus history, streaks, subject visits and paper counts stored on
                      this device. Your custom exam date stays.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep my data</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleReset}
                      className="bg-gradient-to-r from-red-500 to-orange-500 text-white"
                    >
                      Yes, reset
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </GlassCard>
        </StaggerItem>
      </div>
    </section>
  );
}
