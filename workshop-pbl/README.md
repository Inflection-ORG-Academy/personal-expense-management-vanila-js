# ExpenseFlow — 2.5 Hour Live Project-Based Learning (PBL) Workshop

This folder is a **separate, classroom-ready live-coding edition** of ExpenseFlow designed specifically to be built live in a **2.5-hour (150-minute) session**.

> The full multi-module production reference application in the project root (`index.html`, `css/`, `js/`) remains completely untouched and running.

---

## Folder Structure

```text
workshop-pbl/
├── README.md              # This 2.5-hour instructor & student guide
├── starter/               # START HERE during the live session
│   ├── index.html         # Complete HTML + built-in CSS (do not edit during class)
│   └── app.js             # Scaffolded JS with STEP 1–7 TODOs & pre-wired UI hooks
└── final/                 # Complete working reference solution
    ├── index.html         # Identical HTML + built-in CSS
    └── app.js             # Complete STEP 1–7 implementation
```

### Why This Setup Works for a 2.5-Hour Live Session
1. **Built-in CSS (`<style>` inside `index.html`)**: Zero time wasted writing CSS boilerplate live; light/dark theme, responsive mobile drawer, modals, cards, and progress bars are ready immediately.
2. **Single Separate JS File (`app.js`)**: Students stay focused in **one JavaScript file** (`starter/app.js`) without juggling 10 ES module imports during class.
3. **Works Without Build Tools**: Uses `<script src="app.js" defer></script>`, so it runs on VS Code Live Server, `python -m http.server`, or directly in the browser.
4. **Zero Console Errors on Launch**: `starter/app.js` runs cleanly from minute 0 with safe stub returns, letting you test in the browser after every step.

---

## 2.5-Hour (150-Minute) Live Session Agenda

| Time | Duration | Step | Concepts Taught | Live Milestone / Checkpoint |
| :--- | :---: | :--- | :--- | :--- |
| **0:00 – 0:15** | 15 min | **STEP 1** | State object, `crypto.randomUUID()`, `Intl.NumberFormat`, Date formatting | Tour the UI, explain array of objects, implement `generateId()`, `formatCurrency()`, `formatDate()` |
| **0:15 – 0:35** | 20 min | **STEP 2** | `localStorage`, `JSON.stringify()`, `JSON.parse()`, `try/catch` | Implement `save*` / `load*` functions + `loadSampleData()`, verify persistence in DevTools → Application |
| **0:35 – 1:00** | 25 min | **STEP 3** | `.filter()`, `.reduce()`, `.sort()`, `.map()`, `textContent` | Implement `calculateTotalIncome()`, `calculateTotalExpenses()`, `calculateBalance()`, `calculateSavingsRate()`, `calculateCategoryExpenses()`, and `renderDashboard()` |
| **1:00 – 1:30** | 30 min | **STEP 4** | Validation, `createElement()`, `appendChild()`, Event Delegation (`closest()`), `find()`, `findIndex()`, `map()`, `filter()` | Implement `addTransaction()`, `updateTransaction()`, `deleteTransaction()`, and `renderTransactionRows()` (Add, Edit, Delete live!) |
| **1:30 – 1:55** | 25 min | **STEP 5** | `.includes()`, multi-criteria `.filter()`, non-destructive `[...arr].sort()` | Implement `searchTransactions()`, `filterTransactions()`, `sortTransactions()` |
| **1:55 – 2:15** | 20 min | **STEP 6** | Expense-only filtering, percentage math, threshold classes | Implement `calculateBudgetUsage()`, `addBudget()`, `deleteBudget()`, `renderBudgets()` with 80% warning & 100% exceeded banners |
| **2:15 – 2:30** | 15 min | **STEP 7** | `data-theme`, `Blob` + `URL.createObjectURL()`, RFC-4180 CSV escaping | Implement `toggleTheme()`, `exportTransactionsCSV()`, `exportJSONBackup()`, `clearSampleData()`, `clearAllTransactions()`, `clearAllData()` |

---

## Quick Teaching Flow Tips

1. **Open `starter/index.html` in Live Server** and keep Browser DevTools open on the **Console** and **Application → Local Storage** tabs.
2. **After STEP 2**: Click **Load Sample Data** right away! Seeing the sample transactions inside Local Storage gives students an instant visual anchor before building calculations and rendering.
3. **After STEP 3**: Refresh the browser — the 4 KPI cards, Financial Summary, Monthly Bar Chart, Category Breakdown, and Recent 5 Transactions suddenly populate from the sample data!
4. **During STEP 4**: Highlight *why* we use `element.textContent` instead of `innerHTML` for `txn.title` and `txn.description` (XSS safety), and *why* a single `click` listener using `event.target.closest("[data-action]")` handles dynamically created Edit/Delete buttons.
5. **Post-Session Next Step**: Point students to the root project (`../js/`) to show how a single-file app scales cleanly into ES6 modules (`storage.js`, `calculations.js`, `filters.js`, `transactions.js`, `budgets.js`, `categories.js`, `reports.js`, `ui.js`, `app.js`).
