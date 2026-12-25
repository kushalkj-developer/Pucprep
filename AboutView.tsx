"use client";

import {
  Command,
  Download,
  Gauge,
  Keyboard,
  Layers,
  Moon,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { APP_NAME } from "../data";
import { Chip, GlassCard, StaggerItem, ViewHeader } from "./shared";

const FEATURES = [
  {
    icon: Layers,
    title: "Two paper branches",
    desc: "Fresh blueprint model sets and a full decade (2015–2024) of real KSEEB board papers for six subjects.",
    accent: "#22d3ee",
  },
  {
    icon: Gauge,
    title: "Focus timer with a guard",
    desc: "Deep-work sessions that pause and warn you the instant you leave the page. Breaks are counted honestly.",
    accent: "#34d399",
  },
  {
    icon: Moon,
    title: "Study telemetry",
    desc: "Streaks, subject visits, papers opened and focused minutes — all computed locally on your device.",
    accent: "#a78bfa",
  },
  {
    icon: Smartphone,
    title: "Installable web app",
    desc: "Add NOVA·12 to your home screen from your browser menu. It runs standalone, full-screen, like a native app.",
    accent: "#f0abfc",
  },
  {
    icon: Command,
    title: "Command palette",
    desc: "Press Ctrl K (or ⌘ K) to fuzzy-jump to any page or subject paper list without touching the dock.",
    accent: "#fbbf24",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    desc: "No accounts, no tracking, no servers. Everything — stats, exam date, preferences — lives in your browser storage.",
    accent: "#fb7185",
  },
] as const;

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], action: "Open the command palette" },
  { keys: ["Esc"], action: "Close dialogs and the palette" },
  { keys: ["Browser Back"], action: "Same as the Back button on any page" },
  { keys: ["Tab"], action: "Move through the side dock and controls" },
];

export function AboutView() {
  return (
    <section aria-label="About" className="mx-auto max-w-3xl">
      <ViewHeader
        eyebrow="Mission briefing"
        title={`What is ${APP_NAME}?`}
        subtitle="A futuristic, single-page study hub built for Karnataka State Board (KSEEB) Class 12 students. It bundles board-pattern papers, a disciplined focus timer and honest study analytics into one installable web app."
        accent="#f0abfc"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f, i) => (
          <StaggerItem key={f.title} index={i}>
            <GlassCard className="h-full p-5 transition-colors hover:border-white/25">
              <div className="flex items-start gap-3.5">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${f.accent}1a`, color: f.accent }}
                  aria-hidden="true"
                >
                  <f.icon size={19} />
                </span>
                <div>
                  <h2 className="font-semibold text-white">{f.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{f.desc}</p>
                </div>
              </div>
            </GlassCard>
          </StaggerItem>
        ))}
      </div>

      <StaggerItem index={FEATURES.length}>
        <GlassCard className="mt-6 p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-slate-400">
            <Keyboard size={15} className="text-cyan-300" aria-hidden="true" /> Keyboard shortcuts
          </h2>
          <ul className="mt-4 space-y-2.5">
            {SHORTCUTS.map((s) => (
              <li key={s.action} className="flex items-center justify-between gap-4 text-sm">
                <span className="text-slate-400">{s.action}</span>
                <span className="flex shrink-0 gap-1">
                  {s.keys.map((k) => (
                    <kbd
                      key={k}
                      className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-slate-200"
                    >
                      {k}
                    </kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </StaggerItem>

      <StaggerItem index={FEATURES.length + 1}>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Chip className="border-white/10 bg-white/5 text-slate-400">
            <Download size={11} aria-hidden="true" /> Tip: use your browser's "Install app" option for the full experience
          </Chip>
          <Chip className="border-white/10 bg-white/5 text-slate-400">
            <ShieldCheck size={11} className="text-emerald-300" aria-hidden="true" /> Papers are indicative practice material aligned to the board pattern
          </Chip>
        </div>
      </StaggerItem>
    </section>
  );
}
