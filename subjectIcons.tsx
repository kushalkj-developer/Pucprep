"use client";

import {
  Atom,
  BookOpenText,
  Cpu,
  FlaskConical,
  Languages,
  Sigma,
  type LucideIcon,
} from "lucide-react";

export const SUBJECT_ICONS: Record<string, LucideIcon> = {
  physics: Atom,
  chemistry: FlaskConical,
  mathematics: Sigma,
  computerscience: Cpu,
  kannada: BookOpenText,
  english: Languages,
};

export function getSubjectIcon(subjectId: string): LucideIcon {
  return SUBJECT_ICONS[subjectId] ?? BookOpenText;
}
