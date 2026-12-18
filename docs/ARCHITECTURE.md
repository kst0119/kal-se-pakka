# Architecture Overview — KAL SE PAKKA

This document outlines the actual runtime architecture, folder responsibilities, and data flow of **KAL SE PAKKA**.

---

## 1. Directory Structure

```text
src/
├── App.jsx                         # Provider tree, unauthenticated/authenticated gate, lazy view routing
├── main.jsx                        # ReactDOM root entry (React.StrictMode)
├── index.css                       # Tailwind layers, theme variables, reduced-motion-safe animations
├── constants/
│   └── initialTasks.js             # Sample college tasks, category/importance/status constants
├── context/                        # Global state & custom hooks (useTheme, useAuth, useTask)
│   ├── ThemeContext.jsx            # Light/dark theme state + localStorage ('ksp_theme')
│   ├── AuthContext.jsx             # Supabase Auth session listener + Guest Demo mode ('ksp_guest_session')
│   └── TaskContext.jsx             # Task CRUD, Trash, 7-event Activity Log, DSA sync & Recharts telemetry
├── components/
│   ├── auth/AuthView.jsx           # Login, Signup, Forgot Password, and Instant Demo entry
│   ├── common/                     # Reusable UI primitives
│   │   ├── AnimatedNumber.jsx      # Reduced-motion-safe requestAnimationFrame KPI counter
│   │   ├── Badge.jsx               # CategoryBadge, ImportanceBadge, StatusBadge
│   │   ├── Button.jsx              # Standardized button variants, focus states, and loading spinner
│   │   ├── Card.jsx                # Surface container with keyboard-accessible interactive mode
│   │   ├── EditTaskModal.jsx       # Validated task editor updating active list & Max Heap
│   │   ├── FormControls.jsx        # Shared input class builder, FormField wrapper & FieldError
│   │   ├── Modal.jsx               # Accessible dialog shell (role="dialog", Escape/backdrop close)
│   │   ├── NotificationDropdown.jsx# Notification bell & slide-down panel
│   │   ├── PostponeModal.jsx       # Rescheduling modal capturing delay presets and reason
│   │   └── Toast.jsx               # Auto-dismiss & manual-close Gen-Z reaction toast
│   ├── dashboard/                  # DashboardOverview, NextRecommendedTask, TodayOverview, ProductivityIndicator, StatCard
│   ├── history/TaskHistoryView.jsx # Activity Log (7 event filters) & Soft-Delete Trash manager
│   ├── landing/LandingPage.jsx     # Public marketing landing page with scroll-triggered reveals
│   ├── layout/                     # Header.jsx & responsive Sidebar.jsx
│   ├── productivity/ProductivityView.jsx # 4 interactive Recharts visualizations & Procrastination Score
│   └── tasks/                      # AddTaskView.jsx, MyTasksView.jsx, TaskCard.jsx, TaskTable.jsx
├── dsa/                            # Custom Data Structures & Priority Engine (framework-agnostic)
│   ├── MaxHeap.js                  # Binary Max Heap + O(1) idToIndexMap
│   ├── TaskManager.js              # Synchronizes Hash Map (all active tasks) & Max Heap (pending queue)
│   ├── priorityCalculator.js       # Composite Priority Score formula
│   └── testDSA.js                  # Node test suite (91 assertions)
├── lib/
│   └── supabase.js                 # Singleton Supabase client with Vite/Node env fallback
├── services/
│   ├── authService.js              # Supabase Auth wrapper (signUp, signIn, signOut, resetPassword)
│   ├── taskService.js              # Cloud CRUD, soft delete, Trash restore/purge, task_events & notifications
│   ├── testAuthService.js          # Auth verification script
│   ├── testConnection.js           # Environment & Supabase connectivity check
│   ├── testTaskPersistence.js      # Cloud persistence, mappers & Phase 3 test script
│   └── verifySupabaseClient.js     # Client initialization & read check
└── utils/
    ├── analyticsCalculator.js      # Productivity stats, bounded Procrastination Score & Recharts transforms
    ├── dateUtils.js                # Date formatting, overdue detection, local <-> UTC datetime helpers
    └── reactions.js                # Non-repeating Gen-Z contextual toast reaction selector
```

*(Note: Custom hooks `useTheme`, `useAuth`, and `useTask` are co-located inside `src/context/` rather than a separate `src/hooks/` directory.)*

---

## 2. State, Routing & Data Flow

1. **Provider Hierarchy (`src/App.jsx`):**
   - `ThemeProvider` applies `.light` / `.dark` on `<html>` (matching a pre-paint inline `<script>` in `index.html` to avoid theme flash).
   - `AuthProvider` restores persistent Supabase sessions or a local Guest Demo session (`ksp_guest_session`).
   - Unauthenticated users see `LandingPage` or lazy-loaded `AuthView`.
   - Authenticated or Guest users mount `TaskProvider` and `MainLayout`, switching views via `activeTab` (`dashboard`, `tasks`, `add-task`, `productivity`, `history`) with secondary views code-split via `React.lazy` + `Suspense`.

2. **Dual-Mode Persistence (`TaskContext.jsx`):**
   - **Authenticated Supabase Mode:** Fetches `deleted_at IS NULL` active tasks, `deleted_at IS NOT NULL` Trash tasks, chronological `task_events` (with JSONB `metadata`), and `notifications` scoped by `user_id` and enforced by PostgreSQL Row-Level Security (RLS). Failed cloud writes surface explicit errors without faking UI success.
   - **Guest Demo Mode:** Persists active tasks (`ksp_guest_tasks_v1`), Trash (`ksp_guest_trash_v1`), and Activity Log (`ksp_guest_history_v1`) locally in isolated `localStorage` keys so demo usage never leaks into authenticated accounts.

3. **Build Chunking (`vite.config.js`):**
   - Rollup `manualChunks` splits `react-vendor`, `supabase-vendor`, `recharts-vendor`, and `icons-vendor` so the landing page and main shell do not download Recharts until the **Productivity** view is opened.
