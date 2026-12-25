"use client";

/**
 * Focus Timer — Pomodoro-style deep work sessions.
 * CRITICAL FEATURE: the timer auto-pauses and warns the user when they
 * leave the page (tab switch / window minimise / focus loss), tracked via
 * `document.visibilitychange` + `window.blur`.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Coffee, Play, RotateCcw, Square, Pause, Zap } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FOCUS_PRESETS, formatClock, formatDurationLong } from "../data";
import { loadStats, logFocusBreak, logFocusSession, todayKey } from "../stats";
import { Chip, GlassCard, StaggerItem, ViewHeader } from "./shared";
import type { NovaStats } from "../stats";

interface TimerViewProps {
  stats: NovaStats;
  onStatsChange: (stats: NovaStats) => void;
}

type TimerStatus = "ready" | "focusing" | "paused";

const RING_SIZE = 260;
const RING_RADIUS = 116;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TimerView({ stats, onStatsChange }: TimerViewProps) {
  const [durationMin, setDurationMin] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [breaksThisSession, setBreaksThisSession] = useState(0);

  // Mirrors for event listeners (avoid stale closures).
  // Synced in an effect (after commit) so listeners read fresh values.
  const runningRef = useRef(running);
  const pausedRef = useRef(paused);
  const remainingRef = useRef(remaining);
  const durationRef = useRef(durationMin);

  useEffect(() => {
    runningRef.current = running;
    pausedRef.current = paused;
    remainingRef.current = remaining;
    durationRef.current = durationMin;
  }, [running, paused, remaining, durationMin]);

  const durationSec = durationMin * 60;
  const elapsed = durationSec - remaining;
  const progress = durationSec > 0 ? Math.min(elapsed / durationSec, 1) : 0;

  const status: TimerStatus = !running ? "ready" : paused ? "paused" : "focusing";

  const refresh = useCallback(() => {
    onStatsChange(loadStats());
  }, [onStatsChange]);

  /** Log the session (completed or early) and reset the timer. */
  const finishSession = useCallback(
    (completed: boolean) => {
      const seconds = completed ? durationRef.current * 60 : durationRef.current * 60 - remainingRef.current;
      setRunning(false);
      setPaused(false);
      setRemaining(durationRef.current * 60);
      const sessionBreaks = breaksThisSession;
      setBreaksThisSession(0);
      if (seconds >= 30) {
        logFocusSession(seconds);
        refresh();
        toast.success(completed ? "Session complete — well focused!" : "Session logged early", {
          description: `${formatDurationLong(seconds)} added to your study stats${
            sessionBreaks > 0 ? ` · ${sessionBreaks} focus break${sessionBreaks > 1 ? "s" : ""} recorded` : ""
          }.`,
          duration: 5000,
        });
      } else {
        toast.info("Session too short to log", {
          description: "Focus for at least 30 seconds for it to count.",
        });
      }
    },
    [breaksThisSession, refresh]
  );

  // 1-second ticker.
  useEffect(() => {
    if (!running || paused) return;
    const id = window.setInterval(() => {
      setRemaining((r) => Math.max(0, r - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, paused]);

  // Completion watcher: reacts to the ticker reaching zero.
  // setState inside is intentional (external ticker state drives the UI).
  useEffect(() => {
    if (running && remaining === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- timer completion is a reaction to the external ticker
      finishSession(true);
    }
  }, [running, remaining, finishSession]);

  // Tab-switch / window-blur focus guard. THE key feature.
  useEffect(() => {
    const onLeave = () => {
      if (runningRef.current && !pausedRef.current) {
        setPaused(true);
        setBreaksThisSession((b) => b + 1);
        logFocusBreak();
        refresh();
        toast.error("Focus broken — you left the page", {
          description:
            "The timer has paused and this break was logged. Switching tabs costs you momentum — press Resume when you're back.",
          duration: 7000,
        });
      }
    };
    const onVisibility = () => {
      if (document.hidden) onLeave();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onLeave);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onLeave);
    };
  }, [refresh]);

  const pickDuration = (min: number) => {
    if (running) return;
    setDurationMin(min);
    setRemaining(min * 60);
  };

  const start = () => {
    if (remaining === 0) setRemaining(durationSec);
    setBreaksThisSession(0);
    setRunning(true);
    setPaused(false);
    toast.success("Focus session started", {
      description: `${durationMin} minutes. Stay on this page — leaving pauses the timer.`,
    });
  };

  const resume = () => {
    setPaused(false);
    toast.info("Resumed", { description: "Welcome back. Keep the streak alive." });
  };

  const canLogEarly = running && elapsed >= 30;

  const statusLabel =
    status === "focusing"
      ? "Focusing…"
      : status === "paused"
        ? "Paused — focus broken"
        : "Ready to launch";
  const statusColor =
    status === "focusing" ? "#34d399" : status === "paused" ? "#fbbf24" : "#94a3b8";

  const todaySeconds = stats.focusLog[todayKey()] ?? 0;

  return (
    <section aria-label="Focus timer">
      <ViewHeader
        eyebrow="Deep Work Module"
        title="Focus Timer"
        subtitle="Pick a duration, start the session and stay on this page. The timer pauses the moment you drift away — tab switches are counted as focus breaks."
        accent="#34d399"
      />

      <div className="grid gap-6 lg:grid-cols-[auto_1fr] lg:items-start">
        {/* Ring + controls */}
        <StaggerItem index={0} className="mx-auto">
          <GlassCard className="relative p-6 sm:p-8">
            <div className="relative" style={{ width: RING_SIZE, height: RING_SIZE }}>
              <svg
                width={RING_SIZE}
                height={RING_SIZE}
                viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                className="-rotate-90"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="nova-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="55%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgba(148,163,184,0.12)"
                  strokeWidth={12}
                />
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  fill="none"
                  stroke="url(#nova-ring-gradient)"
                  strokeWidth={12}
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={RING_CIRCUMFERENCE * (1 - progress)}
                  style={{
                    transition: "stroke-dashoffset 0.9s linear",
                    filter: "drop-shadow(0 0 10px rgba(52,211,153,0.45))",
                  }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.p
                  key={remaining}
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 1 }}
                  className="font-mono text-5xl font-bold tabular-nums tracking-tight text-white"
                  aria-live="off"
                >
                  {formatClock(remaining)}
                </motion.p>
                <p className="mt-1 text-xs font-semibold" style={{ color: statusColor }}>
                  {statusLabel}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {durationMin} min session · {Math.round(progress * 100)}%
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {!running ? (
                <button
                  type="button"
                  onClick={start}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 text-sm font-bold text-[#05070f] shadow-[0_0_24px_rgba(52,211,153,0.35)] transition-all hover:shadow-[0_0_32px_rgba(52,211,153,0.55)]"
                >
                  <Play size={16} aria-hidden="true" /> Start focus
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => (paused ? resume() : setPaused(true))}
                    className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-bold transition-all ${
                      paused
                        ? "bg-gradient-to-r from-emerald-400 to-cyan-400 text-[#05070f] shadow-[0_0_24px_rgba(52,211,153,0.35)]"
                        : "border border-amber-300/30 bg-amber-300/10 text-amber-200 hover:bg-amber-300/20"
                    }`}
                  >
                    {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
                    {paused ? "Resume" : "Pause"}
                  </button>
                  {canLogEarly && (
                    <button
                      type="button"
                      onClick={() => finishSession(false)}
                      className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-emerald-400/40 hover:text-emerald-200"
                    >
                      <Square size={14} aria-hidden="true" /> Finish & log
                    </button>
                  )}
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setPaused(false);
                  setBreaksThisSession(0);
                  setRemaining(durationSec);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-slate-400 transition-colors hover:border-white/30 hover:text-white"
              >
                <RotateCcw size={14} aria-hidden="true" /> Reset
              </button>
            </div>
          </GlassCard>
        </StaggerItem>

        {/* Right column: presets + stats */}
        <div className="space-y-6">
          <StaggerItem index={1}>
            <GlassCard className="p-5">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-slate-400">
                Session length
              </h2>
              <div className="flex flex-wrap gap-2">
                {FOCUS_PRESETS.map((min) => (
                  <button
                    key={min}
                    type="button"
                    disabled={running}
                    onClick={() => pickDuration(min)}
                    aria-pressed={durationMin === min}
                    className={`h-10 min-w-[64px] rounded-xl border text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                      durationMin === min
                        ? "border-transparent bg-gradient-to-r from-cyan-400 to-emerald-400 text-[#05070f] shadow-[0_0_18px_rgba(52,211,153,0.4)]"
                        : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {min}m
                  </button>
                ))}
                <Select
                  value={String(durationMin)}
                  onValueChange={(v) => pickDuration(Number(v))}
                  disabled={running}
                >
                  <SelectTrigger
                    className="h-10 w-[150px] rounded-xl border-white/10 bg-white/[0.04] text-sm text-slate-300"
                    aria-label="Custom duration (5 to 60 minutes)"
                  >
                    <SelectValue placeholder="Custom" />
                  </SelectTrigger>
                  <SelectContent className="nova-scroll max-h-64 border-white/10 bg-[#0b1020]/95">
                    {Array.from({ length: 12 }, (_, i) => (i + 1) * 5).map((min) => (
                      <SelectItem key={min} value={String(min)}>
                        {min} minutes
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Quick presets above · or any value from 5 to 60 minutes.
              </p>
            </GlassCard>
          </StaggerItem>

          <StaggerItem index={2}>
            <GlassCard className="p-5">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-slate-400">
                Focus record
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <StatTile
                  icon={<Zap size={14} aria-hidden="true" />}
                  label="Focused today"
                  value={formatDurationLong(todaySeconds)}
                  accent="#34d399"
                />
                <StatTile
                  icon={<Coffee size={14} aria-hidden="true" />}
                  label="Total focused"
                  value={formatDurationLong(stats.focusSeconds)}
                  accent="#22d3ee"
                />
                <StatTile
                  icon={<Play size={14} aria-hidden="true" />}
                  label="Sessions"
                  value={String(stats.focusSessions)}
                  accent="#a78bfa"
                />
                <StatTile
                  icon={<AlertTriangle size={14} aria-hidden="true" />}
                  label="Focus breaks (all time)"
                  value={String(stats.focusBreaks)}
                  accent="#fbbf24"
                />
              </div>
              {breaksThisSession > 0 && (
                <Chip className="mt-3 border-amber-400/30 bg-amber-400/10 text-amber-200">
                  <AlertTriangle size={11} aria-hidden="true" /> {breaksThisSession} break
                  {breaksThisSession > 1 ? "s" : ""} this session
                </Chip>
              )}
            </GlassCard>
          </StaggerItem>

          <StaggerItem index={3}>
            <p className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs leading-relaxed text-slate-500">
              <span className="font-semibold text-slate-300">How the guard works:</span> this page
              listens to <code className="font-mono text-slate-400">visibilitychange</code> and{" "}
              <code className="font-mono text-slate-400">window blur</code>. Switch tabs, minimise
              the window or click outside and the running timer pauses instantly, a warning toast
              appears and the break is permanently counted in your stats.
            </p>
          </StaggerItem>
        </div>
      </div>
    </section>
  );
}

function StatTile({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
        <span style={{ color: accent }}>{icon}</span>
        {label}
      </p>
      <p className="mt-1 text-xl font-bold tabular-nums text-white">{value}</p>
    </div>
  );
}
