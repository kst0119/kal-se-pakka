# Testing & Verification — KAL SE PAKKA

This document records the automated test scripts present in the repository, how to run them, and the exact verified results.

---

## 1. Available Commands

| Suite | Command | Scope |
| :--- | :--- | :--- |
| **Production Build** | `npm run build` | Vite production bundling and Rollup chunk output (`dist/`). |
| **DSA & Analytics Tests** | `node src/dsa/testDSA.js` | `MaxHeap`, `priorityCalculator`, `TaskManager` Map/Heap sync, Part 3 filters, Part 4 Procrastination Score & chart helpers. |
| **Persistence & Phase 3 Tests** | `node --env-file=.env src/services/testTaskPersistence.js` | Schema mappers (`dbTaskToAppTask`, `appTaskToDbTask`, `dbEventToAppEvent`), Heap sync from DB rows, live unauthenticated RLS rejection (`42501`), soft-delete/restore/purge guards, and chart completion deduplication. |
| **Supabase Auth Tests** | `node --env-file=.env src/services/testAuthService.js` | Env validation, live Auth health ping, session retrieval, `onAuthStateChange` cleanup, and invalid-login rejection. |
| **Env Connection Diagnostic** | `node src/services/testConnection.js` | Reads `.env`, checks for accidental `service_role` strings, and runs auth ping. |
| **Supabase Client Verification** | `node src/services/verifySupabaseClient.js` | Client initialization, REST table reachability, and auth endpoint check. |

---

## 2. Latest Observed Results (Verified December 18, 2026)

| Check | Result | Details |
| :--- | :--- | :--- |
| `npm run build` | **Passed** (`0` errors) | 2249 modules transformed; split into lazy view chunks (`11.79–19.61 kB`) and vendor chunks (`recharts-vendor`, `supabase-vendor`, `react-vendor`, `icons-vendor`). |
| `node --env-file=.env src/services/testTaskPersistence.js` | **37 / 37 Passed** | All mapper, DSA sync, RLS (`42501`), guard, soft-delete, Trash, 7-event history, and deduplication checks passed. |
| `node --env-file=.env src/services/testAuthService.js` | **11 / 11 Passed** | Supabase Auth endpoint reachable; rejected invalid credentials cleanly. |
| `node src/dsa/testDSA.js` | **89 / 91 Passed (2 Known Failures)** | See **Known Date-Dependent Test Failures** below. |

---

## 3. Known Date-Dependent Test Failures (`src/dsa/testDSA.js`)

Two assertions in `src/dsa/testDSA.js` use hardcoded **November 2026** deadlines (`'2026-11-05T18:00'` and `'2026-11-10T10:00'`):

1. Line 236: `Priority increased with closer deadline (75 -> 75)`
2. Line 390: `Changing deadline to past increases procrastination score (55 -> 55)`

Because the current system date (`2026-12-18`) is later than November 2026, both "before" and "after" test dates evaluate as already overdue, yielding identical scores (`75 -> 75` and `55 -> 55`). All 89 remaining heap, priority, Map/Heap synchronization, filtering, and analytics assertions pass.

---

## 4. Manual Browser Verification Scope

Automated headless browser tests (Playwright/Cypress) and Lighthouse audits are not configured in this repository. Runtime visual checks across `375px`, `430px`, `768px`, `1280px`, and `1440px` viewports, browser console logs, and full interactive Supabase user sign-in/CRUD flows should be verified manually in the browser (`npm run dev`).
