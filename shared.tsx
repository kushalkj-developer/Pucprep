"use client";

/**
 * Shared building blocks for NOVA·12 views.
 */

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export const viewVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
  exit: { opacity: 0, y: -14, transition: { duration: 0.25, ease: "easeIn" as const } },
};

export const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.06 * i, duration: 0.35, ease: "easeOut" as const },
  }),
};

export function StaggerItem({
  index,
  className,
  children,
}: {
  index: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      custom={index}
      variants={staggerItem}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function GlassCard({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-white/[0.04] shadow-[0_8px_32px_rgba(2,6,23,0.5)] backdrop-blur-xl ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

interface ViewHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  accent?: string;
  onBack?: () => void;
  backLabel?: string;
  right?: ReactNode;
}

export function ViewHeader({
  eyebrow,
  title,
  subtitle,
  accent = "#22d3ee",
  onBack,
  backLabel = "Back",
  right,
}: ViewHeaderProps) {
  return (
    <header className="mb-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              {backLabel}
            </button>
          )}
          <p
            className="mb-1 font-mono text-[11px] uppercase tracking-[0.3em]"
            style={{ color: accent }}
          >
            {eyebrow}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
    </header>
  );
}

export function Chip({
  children,
  color,
  className,
}: {
  children: ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${className ?? ""}`}
      style={
        color
          ? { borderColor: `${color}55`, color, backgroundColor: `${color}14` }
          : undefined
      }
    >
      {children}
    </span>
  );
}
