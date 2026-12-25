"use client";

import { FOOTER_TEXT, APP_NAME } from "./data";

interface FooterProps {
  variant?: "full" | "compact";
}

export function Footer({ variant = "compact" }: FooterProps) {
  if (variant === "compact") {
    return (
      <footer className="mt-auto border-t border-white/5 py-4">
        <p className="px-1 text-center text-[11px] tracking-wide text-slate-500">
          {FOOTER_TEXT}
        </p>
      </footer>
    );
  }

  return (
    <footer className="mt-auto border-t border-white/5 bg-black/20 py-6 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-2 px-4 text-center">
        <p className="font-mono text-xs tracking-[0.35em] text-cyan-300/70">{APP_NAME}</p>
        <p className="text-sm text-slate-400">{FOOTER_TEXT}</p>
        <p className="text-[11px] text-slate-600">
          Built for Karnataka State Board (KSEEB) Class 12 students. Papers are indicative
          practice material aligned to the board pattern.
        </p>
      </div>
    </footer>
  );
}
