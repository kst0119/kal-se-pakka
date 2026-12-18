# KAL SE PAKKA — Smart Procrastination & Task Management System

> **Stop romanticizing tomorrow. Start getting things done today.**  
> A student productivity and task-prioritization web application built with **React 18**, **Vite**, **Tailwind CSS**, **Recharts**, **Supabase**, and a **custom Binary Max Heap + Hash Map engine**.

---

## 1. Project Overview

**"Kal Se Pakka"** (*"Definitely Tomorrow"*) captures the classic student habit of pushing assignments and exam prep to tomorrow until deadlines collide at 2 AM. Standard to-do lists treat every task as a flat checklist—causing choice fatigue when multiple deadlines overlap and letting users reschedule endlessly without seeing the cost.

**KAL SE PAKKA** helps **college students and self-directed learners**:
- **Decide what to work on next** using a weighted priority score instead of guessing.
- **Own their schedule slips** by logging postponement reasons and tracking a live Procrastination Index.
- **Keep a complete lifecycle audit** across active tasks, soft-deleted Trash, and a 7-event Activity History.
- **Switch seamlessly between Instant Demo (Guest) mode and private Supabase cloud sync**.

---

## 2. Implemented Features

- **Public Landing Page & Auth Flow:** Playful editorial landing page with scroll-triggered reveals, optional technical breakdown accordion, Login / Signup / Forgot Password via Supabase Auth, plus **1-click Instant Demo (Guest)** access.
- **Smart Next-Task Recommendation:** Surfaces the single highest-priority active task using a custom Binary Max Heap and explains why it ranked first (`0.5 × Urgency + 0.3 × Importance + 0.2 × Effort`).
- **Task Management & Validation:** Create, edit, search, filter (Pending, In Progress, Completed, Overdue, Postponed, category, importance), sort, and toggle between Card Grid and Table views with active duplicate-title prevention and local timezone `datetime-local` handling.
- **Guilt-Aware Postponement Workflow:** Reschedule with quick presets (`Tomorrow Night`, `+3 Hours`, `+3 Days`, `Custom`), record a reason, increment `postponedCount`, and recalculate priority immediately.
- **Soft Delete, Trash & 7-Event Activity History:** Deleting a task moves it to **Trash** (restorable or permanently purgeable while keeping history). Every `Created`, `Updated`, `Completed`, `Postponed`, `Deleted`, `Restored`, and `Reopened` action is logged with timestamps and metadata.
- **Dashboard & Recharts Analytics:** Time-aware greeting, animated KPI summary cards, Productivity Radar completion ring, deduplicated Weekly Productivity & Cumulative Completion Trend charts, Status Breakdown donut, Workload by Category bar chart, and bounded `0–100` Procrastination Score with contextual Gen-Z toast reactions.
- **Notification Centre, Dual Themes & Accessibility:** Notification bell backed by `public.notifications` (with unread badge and mark-read actions), persistent Warm Cream Light / Charcoal Dark themes (pre-paint script prevents flash), keyboard-accessible modals, and `prefers-reduced-motion` support.
- **Dual Persistence Modes:** Authenticated users sync to Supabase (`public.tasks`, `public.task_events`, `public.notifications`) with Row-Level Security; Guest Demo persists tasks, Trash, and history in isolated `ksp_guest_*` `localStorage` keys.

---

## 3. Screenshots & Demo

> **Live Demo & Screenshots Status:** No deployed demo URL or screenshot image files are currently bundled in this repository.

To add visual previews before submitting to recruiters:
1. Run `npm run dev` and capture screenshots at desktop (`1280px`+) and mobile (`375px`) widths for the **Landing Page**, **Dashboard**, **My Tasks**, **Productivity Analytics**, and **History & Trash** views.
2. Save them in a folder such as `docs/screenshots/` (or upload directly into GitHub Issues/README editor) and embed them here with relative Markdown links, e.g.:
   ```markdown
   ![Dashboard Preview](docs/screenshots/dashboard.png)
   ```

---

## 4. Tech Stack

Verified directly from [`package.json`](package.json):

| Package / Tool | Version | Role |
| :--- | :--- | :--- |
| **React & React DOM** | `^18.3.1` | UI component model, Context state, lazy route splitting (`React.lazy`) |
| **Vite** | `^6.0.3` | Dev server and Rollup production bundler with manual vendor chunking |
| **Tailwind CSS** | `^3.4.16` | Utility styling, dark/light `class` theming, custom cream/charcoal/coral/lime palette |
| **Supabase (`@supabase/supabase-js`)** | `^2.118.0` | Email/password authentication, persistent sessions, Postgres + RLS sync |
| **Recharts** | `^3.10.1` | Interactive responsive Pie, Bar, and Area analytics charts |
| **Lucide React** | `^0.469.0` | Crisp UI iconography |
| **JavaScript (ES2022 Modules)** | ES Modules | Custom DSA classes, services, and calculation utilities |

---

## 5. DSA & Technical Highlights

- **Custom Binary Max Heap (`src/dsa/MaxHeap.js`):** Array-backed binary heap paired with an `idToIndexMap` (`Map`) for $O(1)$ node lookup:
  - `peek()` in $O(1)$ powers the **Next Recommended Task** spotlight.
  - `insert()`, `extractMax()`, `updatePriority(id, ...)`, and `remove(id)` run in $O(\log N)$ without scanning the heap linearly.
  - Tie-breaks equal priority scores by earliest `deadline`, then insertion order.
- **Map + Heap Coordinator (`src/dsa/TaskManager.js`):** Keeps all active-list tasks in `taskMap` (`Map`) for $O(1)$ ID access while keeping **only non-completed active tasks** inside `maxHeap`. Completed and soft-deleted (Trash) tasks are automatically excluded from recommendations.
- **Priority & Procrastination Math (`src/dsa/priorityCalculator.js`, `src/utils/analyticsCalculator.js`):** Normalized `0–100` priority scoring (`0.5 × Urgency + 0.3 × Importance + 0.2 × Effort`) and a bounded `0–100` Procrastination Score accounting for active overdue tasks, postponement frequency, inertia, and completion relief.

For complexity tables and detailed formulas, see [`docs/DSA.md`](docs/DSA.md).

---

## 6. Architecture

```text
src/
├── App.jsx             # Provider tree, auth gate, lazy view routing & Suspense fallbacks
├── main.jsx            # ReactDOM entry point
├── index.css           # Base theme tokens, underline links & reduced-motion utilities
├── constants/          # Initial sample tasks & filter constants
├── context/            # ThemeContext, AuthContext & TaskContext (exports useTheme, useAuth, useTask)
├── components/
│   ├── auth/           # Login, Signup, Forgot Password & Guest Demo view
│   ├── common/         # Button, Card, Badge, Modal, FormControls, Toast, AnimatedNumber, NotificationDropdown
│   ├── dashboard/      # DashboardView, StatCard, NextRecommendedTask, TodayOverview, ProductivityIndicator
│   ├── history/        # TaskHistoryView (7-event Activity Log & Trash restore/purge)
│   ├── landing/        # LandingPage with scroll reveals & optional technical accordion
│   ├── layout/         # Header & responsive Sidebar
│   ├── productivity/   # ProductivityView (Recharts analytics & Procrastination Score)
│   └── tasks/          # AddTaskView, MyTasksView, TaskCard, TaskTable
├── dsa/                # MaxHeap, TaskManager, priorityCalculator & DSA test suite
├── lib/                # Singleton Supabase browser/Node client
├── services/           # authService, taskService & Supabase verification scripts
└── utils/              # analyticsCalculator, dateUtils & reactions
```

*(Custom hooks `useTheme`, `useAuth`, and `useTask` are co-located in `src/context/`.)*  
For full data-flow details, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## 7. Installation & Setup

### Prerequisites
- **Node.js** v18+ and **npm**

### Steps

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/kst0119/kal-se-pakka.git
   cd kal-se-pakka
   npm install
   ```

2. **Configure environment variables (optional for Guest Demo, required for Supabase Cloud Sync):**
   Copy [`.env.example`](.env.example) to `.env` and fill in your Supabase project credentials from **Supabase Dashboard → Project Settings → API**:
   ```bash
   cp .env.example .env
   ```
   Environment variables used by `src/lib/supabase.js`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

   > **Security:** Never place a Supabase `service_role` key in `.env` or frontend code, and never commit `.env`.

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Opens at `http://localhost:3000`. Click **Try Instant Demo** to use the app immediately without creating an account.

4. **Build for production:**
   ```bash
   npm run build
   ```
   Outputs optimized, code-split assets into `dist/`.

---

## 8. Testing

| Suite | Command | Latest Observed Result |
| :--- | :--- | :--- |
| **Production Build** | `npm run build` | **Passed** (`0` errors) |
| **Persistence & Phase 3 Suite** | `node --env-file=.env src/services/testTaskPersistence.js` | **37 / 37 Passed** |
| **Supabase Auth Suite** | `node --env-file=.env src/services/testAuthService.js` | **11 / 11 Passed** |
| **DSA & Analytics Suite** | `node src/dsa/testDSA.js` | **89 / 91 Passed** *(2 known date-dependent failures)* |

> **Honest Test Note:** Two assertions in `src/dsa/testDSA.js` compare hardcoded **November 2026** deadlines; when run on `2026-12-18`, those dates are already overdue (`75 -> 75` and `55 -> 55`). No headless browser automation or Lighthouse audits are configured in this repository; UI responsiveness and browser console checks should be verified manually.

See [`docs/TESTING.md`](docs/TESTING.md) for full details and diagnostic scripts.

---

## 9. Supporting Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Folder responsibilities, providers, chunk splitting & dual persistence flow
- [`docs/DSA.md`](docs/DSA.md) — Max Heap complexities, priority formula & Procrastination Score logic
- [`docs/TESTING.md`](docs/TESTING.md) — Test commands, verified results & known limitations
