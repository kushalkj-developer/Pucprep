"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookMarked } from "lucide-react";
import { BRANCHES, SUBJECTS, getPapers, type BranchId, type Subject } from "../data";
import { getSubjectIcon } from "../subjectIcons";
import { Chip, StaggerItem, ViewHeader } from "./shared";

interface BranchViewProps {
  branch: BranchId;
  onBack: () => void;
  navigateSubject: (subjectId: string) => void;
}

export function BranchView({ branch, onBack, navigateSubject }: BranchViewProps) {
  const meta = BRANCHES[branch];

  return (
    <section aria-label={`${meta.title} branch`}>
      <ViewHeader
        eyebrow={`Branch · ${meta.shortTitle}`}
        title={meta.title}
        subtitle={meta.description}
        accent={branch === "models" ? "#22d3ee" : "#f0abfc"}
        onBack={onBack}
        backLabel="Home"
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SUBJECTS.map((subject: Subject, i: number) => {
          const Icon = getSubjectIcon(subject.id);
          const paperCount = getPapers(branch, subject.id).length;
          const countLabel =
            branch === "models" ? `${paperCount} model sets` : `${paperCount} years of papers`;
          return (
            <StaggerItem key={subject.id} index={i}>
              <motion.button
                type="button"
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                onClick={() => navigateSubject(subject.id)}
                aria-label={`Open ${subject.name} — ${meta.title}`}
                className="group relative block h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-left backdrop-blur-xl transition-colors duration-300 hover:border-white/25"
              >
                {/* accent hover glow */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-16 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(circle at 80% 0%, ${subject.accentSoft}, transparent 65%)`,
                  }}
                />
                <div className="relative flex h-full flex-col">
                  <div className="flex items-start justify-between">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: subject.accentSoft,
                        borderColor: `${subject.accent}40`,
                        color: subject.accent,
                      }}
                    >
                      <Icon size={22} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <Chip className="border-white/10 bg-white/5 text-slate-400">{subject.stream}</Chip>
                  </div>

                  <h2 className="mt-4 text-lg font-bold text-white">{subject.name}</h2>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-400">
                    {subject.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Chip className="border-white/10 bg-white/5 text-slate-300">
                      <BookMarked size={12} aria-hidden="true" /> {subject.chapters} chapters
                    </Chip>
                    <Chip className="border-white/10 bg-white/5 text-slate-300">
                      {countLabel}
                    </Chip>
                  </div>

                  <div
                    className="mt-4 flex items-center gap-2 text-sm font-semibold transition-all group-hover:gap-3"
                    style={{ color: subject.accent }}
                  >
                    Open papers
                    <ArrowRight size={15} aria-hidden="true" />
                  </div>
                </div>
              </motion.button>
            </StaggerItem>
          );
        })}
      </div>
    </section>
  );
}
