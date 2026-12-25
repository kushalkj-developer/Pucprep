"use client";

/**
 * Ctrl/Cmd+K command palette — fuzzy navigation to any view or subject page.
 */

import { useEffect } from "react";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import {
  BarChart3,
  FileStack,
  History,
  Info,
  Orbit,
  Timer,
  type LucideIcon,
} from "lucide-react";
import { SUBJECTS } from "./data";
import { getSubjectIcon } from "./subjectIcons";
import type { Route } from "./useHashRouter";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navigate: (route: Route) => void;
}

export function CommandPalette({ open, onOpenChange, navigate }: CommandPaletteProps) {
  const go = (route: Route) => {
    onOpenChange(false);
    navigate(route);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const navItems: Array<{ label: string; icon: LucideIcon; route: Route; hint: string }> = [
    { label: "Home", icon: Orbit, route: { view: "home" }, hint: "Mission control" },
    { label: "Model Question Papers", icon: FileStack, route: { view: "branch", branch: "models" }, hint: "Branch overview" },
    { label: "Previous Year Questions", icon: History, route: { view: "branch", branch: "pyqs" }, hint: "Branch overview" },
    { label: "Focus Timer", icon: Timer, route: { view: "timer" }, hint: "Start a deep-work session" },
    { label: "Study Stats", icon: BarChart3, route: { view: "stats" }, hint: "Progress dashboard" },
    { label: "About", icon: Info, route: { view: "about" }, hint: "About NOVA·12" },
  ];

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Command Palette" description="Jump anywhere in the hub">
      <CommandInput placeholder="Type a page or subject…" />
      <CommandList className="nova-scroll">
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigate">
          {navItems.map((item) => (
            <CommandItem
              key={item.label}
              onSelect={() => go(item.route)}
              className="gap-3"
            >
              <item.icon size={16} className="text-cyan-300" aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              <span className="text-xs text-slate-500">{item.hint}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Subjects — Model QPs">
          {SUBJECTS.map((s) => {
            const Icon = getSubjectIcon(s.id);
            return (
              <CommandItem
                key={`m-${s.id}`}
                onSelect={() => go({ view: "subject", branch: "models", subject: s.id })}
                className="gap-3"
              >
                <Icon size={16} style={{ color: s.accent }} aria-hidden="true" />
                <span className="flex-1">
                  {s.name} <span className="text-slate-500">· Model QPs</span>
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Subjects — PYQs">
          {SUBJECTS.map((s) => {
            const Icon = getSubjectIcon(s.id);
            return (
              <CommandItem
                key={`p-${s.id}`}
                onSelect={() => go({ view: "subject", branch: "pyqs", subject: s.id })}
                className="gap-3"
              >
                <Icon size={16} style={{ color: s.accent }} aria-hidden="true" />
                <span className="flex-1">
                  {s.name} <span className="text-slate-500">· PYQs</span>
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Jump to paper">
          {SUBJECTS.slice(0, 2).map((s) => (
            <CommandItem
              key={`latest-${s.id}`}
              value={`${s.name} latest pyq ${s.paperCode}`}
              onSelect={() => go({ view: "subject", branch: "pyqs", subject: s.id })}
              className="gap-3"
            >
              <History size={16} className="text-fuchsia-300" aria-hidden="true" />
              <span className="flex-1">{s.name} — latest board paper (PYQ)</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
