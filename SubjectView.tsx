"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Download,
  Eye,
  FileText,
  Hourglass,
  ListFilter,
  Search,
  SlidersHorizontal,
  Trophy,
} from "lucide-react";
import {
  BRANCHES,
  SUBJECT_MAP,
  getPapers,
  type BranchId,
  type Paper,
} from "../data";
import { SUBJECT_ICONS } from "../subjectIcons";
import { BookOpenText } from "lucide-react";
import { trackPaperOpen } from "../stats";
import { Chip, StaggerItem, ViewHeader } from "./shared";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SubjectViewProps {
  branch: BranchId;
  subjectId: string;
  onBack: () => void;
}

type PaperAction = "view" | "download";

interface FilterDef {
  key: string;
  label: string;
  match: (paper: Paper) => boolean;
}

function filtersFor(branch: BranchId): FilterDef[] {
  if (branch === "models") {
    return [
      { key: "all", label: "All sets", match: () => true },
      { key: "full", label: "Full length · 80 marks", match: (p) => p.marks === 80 },
      { key: "quick", label: "Quick revision · 40 marks", match: (p) => p.marks === 40 },
    ];
  }
  return [
    { key: "all", label: "All years", match: () => true },
    { key: "recent", label: "Recent 5 years", match: (p) => p.year >= 2020 },
    { key: "classic", label: "Classic era · 2015–2019", match: (p) => p.year < 2020 },
  ];
}

export function SubjectView({ branch, subjectId, onBack }: SubjectViewProps) {
  const subject = SUBJECT_MAP[subjectId];
  const branchMeta = BRANCHES[branch];
  const papers = useMemo(() => getPapers(branch, subjectId), [branch, subjectId]);
  const filters = useMemo(() => filtersFor(branch), [branch]);

  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortDesc, setSortDesc] = useState(branch === "pyqs");
  const [modalPaper, setModalPaper] = useState<{ paper: Paper; action: PaperAction } | null>(null);

  const Icon = SUBJECT_ICONS[subjectId] ?? BookOpenText;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filter = filters.find((f) => f.key === activeFilter) ?? filters[0];
    const matched = papers.filter((p) => {
      if (!filter.match(p)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.meta.toLowerCase().includes(q) ||
        String(p.year).includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
    const sorted = [...matched];
    if (branch === "pyqs") {
      sorted.sort((a, b) => (sortDesc ? b.year - a.year : a.year - b.year));
    } else {
      sorted.sort((a, b) =>
        sortDesc ? b.code.localeCompare(a.code) : a.code.localeCompare(b.code)
      );
    }
    return sorted;
  }, [papers, query, activeFilter, sortDesc, filters, branch]);

  if (!subject) {
    return (
      <section aria-label="Subject not found">
        <ViewHeader
          eyebrow="404"
          title="Subject not found"
          subtitle="That subject does not exist in this branch."
          onBack={onBack}
          backLabel="Back"
        />
      </section>
    );
  }

  const openAction = (paper: Paper, action: PaperAction) => {
    trackPaperOpen();
    setModalPaper({ paper, action });
  };

  return (
    <section aria-label={`${subject.name} — ${branchMeta.title}`}>
      <ViewHeader
        eyebrow={`${branchMeta.shortTitle} · ${subject.stream}`}
        title={`${subject.name} — ${branchMeta.title}`}
        subtitle={subject.description}
        accent={subject.accent}
        onBack={onBack}
        backLabel={branchMeta.shortTitle}
        right={
          <span
            className="flex h-16 w-16 items-center justify-center rounded-2xl border"
            style={{
              backgroundColor: subject.accentSoft,
              borderColor: `${subject.accent}44`,
              color: subject.accent,
              boxShadow: `0 0 32px ${subject.accent}22`,
            }}
            aria-hidden="true"
          >
            <Icon size={30} strokeWidth={1.8} />
          </span>
        }
      />

      {/* Search + filter bar */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${subject.name} papers by title, code, year or tag…`}
            aria-label="Search papers"
            className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-500 outline-none backdrop-blur transition-colors focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/20"
          />
        </div>
        <button
          type="button"
          onClick={() => setSortDesc((v) => !v)}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white"
          aria-label="Toggle sort order"
        >
          <SlidersHorizontal size={15} aria-hidden="true" />
          {branch === "pyqs"
            ? sortDesc
              ? "Newest first"
              : "Oldest first"
            : sortDesc
              ? "Latest sets first"
              : "Set order"}
        </button>
      </div>

      {/* Filter chips */}
      <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
        <ListFilter size={14} className="text-slate-500" aria-hidden="true" />
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setActiveFilter(f.key)}
            aria-pressed={activeFilter === f.key}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
              activeFilter === f.key
                ? "border-transparent text-[#05070f] shadow-[0_0_16px_rgba(34,211,238,0.4)]"
                : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-white/25 hover:text-slate-200"
            }`}
            style={
              activeFilter === f.key
                ? { background: `linear-gradient(90deg, #22d3ee, ${subject.accent})` }
                : undefined
            }
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-slate-500" aria-live="polite">
          {visible.length} / {papers.length} papers
        </span>
      </div>

      {/* Paper list */}
      <div className="nova-scroll max-h-[62vh] space-y-3 overflow-y-auto pr-1 lg:max-h-[70vh]">
        <AnimatePresence mode="popLayout">
          {visible.map((paper, i) => (
            <motion.article
              key={paper.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25, delay: Math.min(i * 0.04, 0.3) }}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl transition-colors hover:border-white/25 sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: subject.accentSoft, color: subject.accent }}
                  aria-hidden="true"
                >
                  <FileText size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-white">{paper.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    <span className="font-mono">{paper.code}</span> · {paper.meta}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <Chip className="border-white/10 bg-white/5 text-slate-300">
                      <Trophy size={11} aria-hidden="true" /> {paper.marks} marks
                    </Chip>
                    <Chip className="border-white/10 bg-white/5 text-slate-300">
                      <Hourglass size={11} aria-hidden="true" /> {paper.duration}
                    </Chip>
                    <Chip className="border-white/10 bg-white/5 text-slate-300">
                      <Clock size={11} aria-hidden="true" /> {paper.year}
                    </Chip>
                    {paper.tags.slice(0, 2).map((tag) => (
                      <Chip
                        key={tag}
                        color={subject.accent}
                        className="border-white/10 bg-white/5"
                      >
                        {tag}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => openAction(paper, "view")}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 text-sm font-semibold text-cyan-200 transition-all hover:bg-cyan-400/20 hover:shadow-[0_0_18px_rgba(34,211,238,0.35)] sm:flex-none"
                  >
                    <Eye size={15} aria-hidden="true" />
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => openAction(paper, "download")}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-slate-200 transition-all hover:border-violet-400/40 hover:bg-violet-400/15 sm:flex-none"
                  >
                    <Download size={15} aria-hidden="true" />
                    Download
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
        {visible.length === 0 && (
          <StaggerItem index={0}>
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
              <Search size={22} className="mx-auto mb-3 text-slate-600" aria-hidden="true" />
              <p className="font-medium text-slate-300">No papers match your search</p>
              <p className="mt-1 text-sm text-slate-500">
                Try a different keyword or clear the filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveFilter("all");
                }}
                className="mt-4 rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
              >
                Clear search & filters
              </button>
            </div>
          </StaggerItem>
        )}
      </div>

      {/* Coming soon modal */}
      <Dialog open={modalPaper !== null} onOpenChange={(open) => !open && setModalPaper(null)}>
        <DialogContent className="max-w-md border-white/15 bg-[#0b1020]/95 backdrop-blur-2xl sm:rounded-2xl">
          {modalPaper && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{ backgroundColor: subject.accentSoft, color: subject.accent }}
                    aria-hidden="true"
                  >
                    <FileText size={16} />
                  </span>
                  {modalPaper.action === "view" ? "View paper" : "Download paper"}
                </DialogTitle>
                <DialogDescription className="pt-1 text-sm leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-200">{modalPaper.paper.title}</span> —{" "}
                  {modalPaper.paper.code} · {modalPaper.paper.marks} marks ·{" "}
                  {modalPaper.paper.duration}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-2 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] p-4">
                <p className="font-semibold text-cyan-200">Paper coming soon</p>
                <p className="mt-1 text-sm text-slate-400">
                  The digitised PDF for this paper is being typeset and verified against the board
                  pattern. It will appear here with full solutions and marking scheme.
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: "38%" }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400"
                  />
                </div>
                <p className="mt-2 text-right font-mono text-[10px] text-slate-500">
                  digitising · 38%
                </p>
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    toast.success("Reminder set", {
                      description: "You'll see a badge on this paper when it releases.",
                    });
                    setModalPaper(null);
                  }}
                  className="h-10 flex-1 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-sm font-bold text-[#05070f] transition-all hover:shadow-[0_0_24px_rgba(34,211,238,0.45)]"
                >
                  Notify me on release
                </button>
                <button
                  type="button"
                  onClick={() => setModalPaper(null)}
                  className="h-10 flex-1 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/30"
                >
                  Maybe later
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
