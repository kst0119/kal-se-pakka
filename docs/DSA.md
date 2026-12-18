# Data Structures & Algorithms — KAL SE PAKKA

Rather than sorting arrays repeatedly on the UI thread, **KAL SE PAKKA** delegates active task prioritization and lookup to framework-agnostic data structures in `src/dsa/`.

---

## 1. Custom Binary Max Heap (`src/dsa/MaxHeap.js`)

Active (non-completed, non-deleted) tasks are organized in a 0-indexed array-backed binary Max Heap paired with an internal index map (`idToIndexMap: Map<id, index>`).

### Ordering & Tie-Breaking (`_defaultComparator`)
1. **Primary:** Higher `priority` score floats to the root.
2. **Secondary:** Earlier `deadline` wins if priorities are equal.
3. **Tertiary:** Earlier `insertionOrder` wins if both priority and deadline match.

### Verified Time Complexities

| Method | Complexity | Implementation Mechanism |
| :--- | :--- | :--- |
| `peek()` | $O(1)$ | Reads `this.heap[0]` directly. |
| `size()`, `isEmpty()`, `contains(id)`, `get(id)` | $O(1)$ | Uses array length or `idToIndexMap.get(id)`. |
| `insert(item)` | $O(\log N)$ | Pushes to end of array and runs `heapifyUp(newIndex)` (or delegates to `updatePriority` if ID exists). |
| `extractMax()` | $O(\log N)$ | Swaps root with last element, pops, and runs `heapifyDown(0)`. |
| `updatePriority(id, newPriority, updatedData)` | $O(\log N)$ | Locates index in $O(1)$ via `idToIndexMap`, updates payload, and runs `heapifyUp` or `heapifyDown`—avoiding an $O(N)$ linear scan. |
| `remove(id)` | $O(\log N)$ | Locates index in $O(1)$ via `idToIndexMap`, replaces with last leaf, and restores heap property up or down. |

---

## 2. Composite Priority Formula (`src/dsa/priorityCalculator.js`)

`calculatePriorityScore(task)` normalizes three factors onto a `0–100` scale and combines them with fixed weights:

$$\text{Priority Score} = \text{clamp}_{0..100}\big(0.5 \times \text{Urgency} + 0.3 \times \text{Importance} + 0.2 \times \text{Effort}\big)$$

- **Urgency (50% weight):** Scales remaining hours until `deadline`:
  - Overdue ($\le 0$h): `100`
  - $\le 2$h: `98`
  - Smooth piecewise interpolation from `98` down to `25` across `2h–168h` (1 week), scaling down to a floor of `5` beyond 7 days. Missing/invalid deadlines default to `25`.
- **Importance (30% weight):** `High` → `100`, `Medium` → `60`, `Low` → `30`.
- **Effort (20% weight):** Higher estimated effort scores higher (`<=0.5h` → `20`, `1h` → `35`, `2h` → `55`, `3h` → `70`, `4h` → `85`, `>=5h` → `100`) so heavy assignments surface early enough to avoid last-minute cramming.

The calculator also emits a human-readable `reason` explaining why the root task was recommended on the Dashboard.

---

## 3. Coordinator & Synchronization (`src/dsa/TaskManager.js`)

`TaskManager` maintains strict invariants between two structures:
- **`taskMap` (`Map`):** Stores **all active-list tasks** (Pending, In Progress, Overdue, and Completed) for $O(1)$ `getTask(id)` / `hasTask(id)` lookups.
- **`maxHeap` (`MaxHeap`):** Stores **only non-completed active tasks** (`status !== 'Completed'`).

In `TaskContext.jsx`, `syncedTaskManager` is memoized per `tasks` update (`useMemo`), so completed or soft-deleted (Trash) tasks are excluded from recommendations, while `verifySynchronization()` programmatically asserts Map/Heap parity in tests and runtime telemetry.

---

## 4. Procrastination Score (`src/utils/analyticsCalculator.js`)

`calculateProcrastinationScore(tasks)` computes a bounded `0–100` index:
- Returns `0` when the task list is empty or all tasks are `Completed` (past deadlines on completed tasks are **not** penalized).
- Combines **Overdue Pressure** (up to `55` pts, minimum `20` if any active task is overdue), **Postponement Debt** (up to `35` pts from delayed task ratio and cumulative `postponedCount`), and **Inertia** (`+10` pts when `>= 2` active tasks exist with `0` completions), minus up to `15` pts of **Completion Relief**.
