"use client";

/**
 * Floating side dock — the app's primary navigation.
 * Desktop: a glass rail pinned to the right edge with hover tooltips.
 * Mobile: collapses to a minimal edge trigger that slides the dock out.
 */

import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  FileStack,
  History,
  Info,
  Orbit,
  Sparkles,
  Timer,
  Command as CommandIcon,
  X,
} from "lucide-react";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { Route } from "./useHashRouter";

interface SideDockProps {
  route: Route;
  navigate: (route: Route) => void;
  onOpenPalette: () => void;
}

type DockKey = "home" | "models" | "pyqs" | "timer" | "stats" | "about";

interface DockItem {
  key: DockKey;
  label: string;
  hint: string;
  icon: LucideIcon;
  route: Route;
}

const ITEMS: DockItem[] = [
  { key: "home", label: "Home", hint: "Mission control", icon: Orbit, route: { view: "home" } },
  { key: "models", label: "Model QPs", hint: "Blueprint practice sets", icon: FileStack, route: { view: "branch", branch: "models" } },
  { key: "pyqs", label: "PYQs", hint: "2015 – 2024 board papers", icon: History, route: { view: "branch", branch: "pyqs" } },
  { key: "timer", label: "Focus Timer", hint: "Deep-work sessions", icon: Timer, route: { view: "timer" } },
  { key: "stats", label: "Study Stats", hint: "Your progress dashboard", icon: BarChart3, route: { view: "stats" } },
  { key: "about", label: "About", hint: "What is NOVA·12?", icon: Info, route: { view: "about" } },
];

function activeKey(route: Route): DockKey {
  switch (route.view) {
    case "home":
      return "home";
    case "branch":
    case "subject":
      return route.branch;
    case "timer":
      return "timer";
    case "stats":
      return "stats";
    case "about":
      return "about";
  }
}

const dockVariants = {
  hidden: { opacity: 0, x: 24 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: 0.05 * i, type: "spring", stiffness: 260, damping: 22 },
  }),
};

function DockButton({
  item,
  active,
  index,
  onClick,
}: {
  item: DockItem;
  active: boolean;
  index: number;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <motion.div
      custom={index}
      variants={dockVariants}
      initial="hidden"
      animate="visible"
      className="group relative"
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={`${item.label} — ${item.hint}`}
        aria-current={active ? "page" : undefined}
        className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 ${
          active
            ? "bg-cyan-400/15 text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.35)]"
            : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
        }`}
      >
        <Icon size={20} strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
        <span
          className={`pointer-events-none absolute right-0 top-1/2 h-6 w-[3px] -translate-y-1/2 translate-x-1 rounded-full bg-gradient-to-b from-cyan-300 to-violet-400 transition-opacity duration-300 ${
            active ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
        />
        {/* Tooltip (desktop) */}
        <span
          role="tooltip"
          className="pointer-events-none absolute right-full top-1/2 z-20 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#0b1020]/95 px-3 py-1.5 text-left opacity-0 shadow-xl backdrop-blur transition-all duration-200 group-hover:opacity-100 sm:block"
        >
          <span className="block text-xs font-semibold text-slate-100">{item.label}</span>
          <span className="block text-[10px] text-slate-400">{item.hint}</span>
        </span>
      </button>
    </motion.div>
  );
}

export function SideDock({ route, navigate, onOpenPalette }: SideDockProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = activeKey(route);

  const go = (r: Route) => {
    setMobileOpen(false);
    navigate(r);
  };

  return (
    <>
      {/* Mobile: minimal edge trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-label="Open navigation menu"
        aria-expanded={mobileOpen}
        className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-1 rounded-l-2xl border border-r-0 border-white/10 bg-[#0b1020]/85 px-1.5 py-3 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.25)] backdrop-blur transition-colors hover:text-cyan-200 sm:hidden"
      >
        {mobileOpen ? <X size={16} aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
        <span
          className="text-[9px] font-bold tracking-[0.2em] [writing-mode:vertical-rl]"
          aria-hidden="true"
        >
          MENU
        </span>
      </button>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] sm:hidden"
          />
        )}
      </AnimatePresence>

      {/* The dock itself */}
      <nav
        aria-label="Primary navigation"
        className={`fixed right-0 top-1/2 z-40 -translate-y-1/2 transition-transform duration-300 sm:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "translate-x-full sm:translate-x-0"
        }`}
      >
        <div className="flex flex-col items-center gap-1.5 rounded-l-2xl border border-r-0 border-white/10 bg-[#0b1020]/80 p-2 shadow-[0_8px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          {ITEMS.map((item, i) => (
            <DockButton
              key={item.key}
              item={item}
              index={i}
              active={active === item.key}
              onClick={() => go(item.route)}
            />
          ))}

          <div className="my-0.5 h-px w-7 bg-white/10" aria-hidden="true" />

          <motion.div custom={ITEMS.length} variants={dockVariants} initial="hidden" animate="visible">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPalette();
              }}
              aria-label="Open command palette (Ctrl K)"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition-all duration-300 hover:bg-white/5 hover:text-violet-300"
            >
              <CommandIcon size={19} strokeWidth={1.9} aria-hidden="true" />
            </button>
          </motion.div>
        </div>
      </nav>
    </>
  );
}
