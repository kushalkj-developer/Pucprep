# 🌌 NOVA·12 — PUC Prep (KSEEB Class 12 Exam Prep Hub)

A futuristic, study-friendly **web app (PWA / installable web APK)** for **Karnataka State Board (KSEEB) Class 12 / 2nd PUC** board exam preparation.

Built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**.

---

## ✨ Features

### 📚 Two Branches — 6 Subjects Each
- **Model Question Papers** — practice sets for Class 12
- **Previous Year Questions (PYQs)** — year-wise papers
- **Subjects**: Physics, Chemistry, Mathematics, Computer Science, Kannada, English
- Each subject has its own unique icon + neon accent identity
- Search, filter chips, sorting, and marks/duration badges on every paper list

### ⏱️ Focus Timer (Tab-Proof)
- Pomodoro-style presets (5 / 15 / 25 / 45 / 60 min) + custom duration
- Gradient circular progress ring
- **Auto-pauses with a "Focus broken" warning** if you switch tabs, minimize the window, or leave the app (via `visibilitychange` + `window.blur`)
- Tracks focus breaks, completed sessions, and total focused minutes

### 📊 Study Stats Dashboard
- **Exam countdown** with editable target date (persisted)
- KPI grid: focus minutes, streaks, subjects visited, papers opened
- Per-subject visit bars + last-7-days focus chart
- Day streak tracking

### 🎨 Futuristic UI/UX
- Animated aurora + starfield background
- Glassmorphism cards with neon glow hover effects
- **Right-edge floating glass dock** navigation (collapses to a floating edge trigger on mobile) — no boring bottom menus
- Smooth animated page transitions with staggered entrances
- Fully responsive (mobile + desktop)

### ⌨️ Command Palette
- Press **Ctrl+K** anywhere for fuzzy search + instant deep links to all pages and 12 subject sections

### 📲 Installable PWA
- Add to home screen and use it like a native app (standalone display, custom icons, theme color)

---

## 🗂️ Project Structure

```
src/
├── app/
│   ├── layout.tsx          # PWA metadata + app shell
│   ├── page.tsx            # Single route — client-side hash router inside
│   └── globals.css         # Aurora/twinkle animations, scrollbars
├── components/
│   ├── kseeb/
│   │   ├── AppShell.tsx    # View router + transitions
│   │   ├── data.ts         # Branches, subjects, papers
│   │   ├── useHashRouter.ts# Deep-linkable hash routing
│   │   ├── SideDock.tsx    # Floating edge navigation
│   │   ├── CommandPalette.tsx
│   │   ├── stats.ts        # localStorage stats store
│   │   └── views/          # Home, Branch, Subject, Timer, Stats, About
│   └── ui/                 # shadcn/ui components
└── public/
    ├── manifest.webmanifest
    └── icon.svg / icon-maskable.svg
```

---

## 🚀 Getting Started

```bash
# Install dependencies
bun install   # or npm install

# Run the dev server
bun run dev   # or npm run dev

# Lint
bun run lint
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| UI Components | shadcn/ui |
| Persistence | localStorage |
| PWA | Web App Manifest |

---

## 🗺️ Roadmap

- [ ] Attach real KSEEB paper PDFs
- [ ] Chapter-wise question tagging
- [ ] Syllabus tracker per subject
- [ ] Flashcards & revision mode

---

## 📄 License

© 2025 NOVA·12 (PUC Prep). All Rights Reserved.
