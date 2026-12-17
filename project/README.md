# ExpenseFlow — Personal Expense Management System

**ExpenseFlow** is a complete, responsive Personal Expense Management Web Application built exclusively with **HTML5, CSS3, Pure Vanilla JavaScript (ES6+ Modules), and Browser Local Storage**.

Designed as both a practical personal finance tool and a real-world **teaching project**, ExpenseFlow demonstrates core frontend engineering concepts without relying on frameworks, build tools, charting libraries, or a backend server.

---

## 1. Project Overview

ExpenseFlow allows users to record, organize, analyze, and back up personal income and expenses directly in the browser:

- **Dashboard Overview**: Live KPI summary cards (Total Balance, Total Income, Total Expenses, Total Transactions), Financial Summary with Savings Rate, Recent 5 Transactions, Expense by Category bars, and a 6-month Monthly Overview bar chart.
- **Full Transaction CRUD**: Add, read, edit, and delete transactions with inline validation, custom confirmation dialogs, and toast notifications.
- **Search, Filter & Sort**: Case-insensitive search across title/category/description combined with type, category, period (current month, previous month, custom month, date range), and 5 sort modes.
- **Categories Management**: Built-in income/expense categories plus custom category creation, renaming (with automatic cascading updates), and safe deletion.
- **Budget Tracking**: Monthly overall and category-wise expense limits with 80% warning and 100% exceeded alerts.
- **Reports & Analytics**: Monthly income, expenses, net savings, average expense, top spending category, highest individual expense, and monthly expense trend visualization.
- **Settings & Portability**: Light/Dark mode, multi-currency display (`INR`, `USD`, `EUR`), selectable date formats, RFC-4180 CSV export, full JSON backup/restore with schema validation, and a clearly tagged Sample Dataset for classroom practice.

---

## 2. Technology Stack

- **HTML5**: Semantic landmarks (`<aside>`, `<header>`, `<main>`, `<section>`), accessible forms, and native modal/dialog attributes.
- **CSS3**: Custom design tokens via CSS Variables (`:root` and `[data-theme="dark"]`), Flexbox, CSS Grid, and responsive media queries (no Bootstrap or Tailwind).
- **Vanilla JavaScript (ES6+)**: Modular `<script type="module">` architecture using `import`/`export`, `crypto.randomUUID()`, `Intl.NumberFormat`, and pure DOM APIs.
- **Browser Local Storage**: Client-side persistence using `window.localStorage`.

---

## 3. Project Folder Structure

```text
personal_expense_management/
│
├── index.html               # Semantic HTML shell, views, and modals
├── README.md                # Student teaching guide & documentation
│
├── css/
│   ├── style.css            # Design tokens (CSS variables), light/dark themes, base reset
│   ├── layout.css           # Sidebar, sticky header, view grids, responsive shell
│   ├── components.css       # Cards, tables, forms, CSS charts, progress bars, modals, toasts
│   └── responsive.css       # Tablet & mobile drawer, mobile transaction cards, touch targets
│
└── js/
    ├── app.js               # Main controller: state, navigation, event listeners, renderApp()
    ├── storage.js           # Local Storage read/write, JSON safety, defaults, sample data
    ├── utils.js             # ID generation, currency/date formatting, CSV escaping, downloads
    ├── calculations.js      # Pure math for totals, savings rate, breakdowns, trends, budgets
    ├── filters.js           # Non-destructive search, filter, and sort pipeline
    ├── transactions.js      # Transaction validation, CRUD operations, and CSV export
    ├── budgets.js           # Monthly overall & category budget CRUD and validation
    ├── categories.js        # Income/expense category CRUD and lifetime usage statistics
    ├── reports.js           # Reports view metric coordination and rendering
    └── ui.js                # Safe DOM construction, charts, modals, confirm dialog, toasts
```

---

## 4. How to Run the Project

Because ExpenseFlow uses native **ES Modules** (`<script type="module" src="js/app.js">`), browsers enforce CORS restrictions on `file://` URLs. Run it through any local static development server:

### Option A: VS Code Live Server (Recommended for Students)
1. Open the project folder in **Visual Studio Code**.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` and select **Open with Live Server**.

### Option B: Python Built-in HTTP Server
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

---

## 5. Application Architecture

ExpenseFlow follows a **unidirectional, modular architecture** that separates **Data Persistence**, **Pure Business Logic**, **DOM Rendering**, and **Application Coordination**:

1. **Persistence (`storage.js`)**: Knows *only* how to read/write Local Storage safely.
2. **Domain Logic (`transactions.js`, `budgets.js`, `categories.js`, `filters.js`, `calculations.js`)**: Pure JavaScript functions that take arrays/objects as input and return new arrays/results—making them easy to understand and unit-test independently of the browser UI.
3. **Presentation (`ui.js`, `reports.js`)**: Converts state into DOM elements safely without storing application state inside the HTML.
4. **Controller (`app.js`)**: Holds the in-memory `state` object, listens for user events, calls domain functions, and triggers `renderApp()`.

---

## 6. Why We Use Arrays of Objects

In JavaScript, real-world collections like transactions or budgets are modeled as **arrays of objects** (`Array<Object>`):

```js
const transactions = [
  {
    id: "txn_001",
    title: "Monthly Salary",
    amount: 30000,
    type: "income",
    category: "Salary",
    date: "2026-12-01",
    description: "December salary",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: null
  }
];
```

**Why this structure?**
- **Arrays (`[...]`)** preserve ordered lists and unlock built-in methods like `.filter()`, `.map()`, `.reduce()`, and `.sort()`.
- **Objects (`{...}`)** group named properties (`title`, `amount`, `date`) for each single record so code reads like English (`txn.amount` instead of `txn[1]`).
- **Plain configuration objects** (like `settings`) store single key-value settings (`{ theme: "light", currency: "INR" }`) for instant $O(1)$ property lookup.

---

## 7. How Browser Local Storage Works

`window.localStorage` is a synchronous key-value store built into every modern browser that persists data across page reloads and browser restarts (scoped per origin).

ExpenseFlow stores each domain under its own dedicated key so data remains clean and modular:

- `expenseflow_transactions`: Array of transaction objects
- `expenseflow_budgets`: Array of monthly budget objects
- `expenseflow_categories`: Array of category objects
- `expenseflow_settings`: Settings configuration object

Inspect them anytime in **Browser DevTools → Application → Local Storage**.

---

## 8. `JSON.stringify()` and `JSON.parse()`

Local Storage can **only store strings**. If you pass a JavaScript array directly, JavaScript converts it to `"[object Object]"`.

- **`JSON.stringify(data)`**: Serializes a JavaScript array or object into a JSON string before saving:
  ```js
  localStorage.setItem("expenseflow_transactions", JSON.stringify(transactions));
  ```
- **`JSON.parse(rawString)`**: Converts the stored JSON string back into a live JavaScript array or object when loading:
  ```js
  const raw = localStorage.getItem("expenseflow_transactions");
  const transactions = raw ? JSON.parse(raw) : [];
  ```
Always wrap `JSON.parse()` and `localStorage.setItem()` in `try / catch` blocks (as seen in `js/storage.js`) to gracefully handle corrupted data or `QuotaExceededError`.

---

## 9. Explanation of CRUD Operations

CRUD stands for the four fundamental operations on persistent data:

1. **Create (`addTransaction`)**: Validates input, trims whitespace, assigns a unique ID via `crypto.randomUUID()`, prepends the new object to a new array `[newTransaction, ...transactions]`, and saves to Local Storage.
2. **Read (`loadTransactions`, `getTransactionById`, `renderApp`)**: Loads the array from Local Storage and renders KPI cards, charts, tables, and mobile cards.
3. **Update (`updateTransaction`)**: Locates the record by `id` (preserving its original `id` and `createdAt`), maps over the array to replace only the matching object with updated fields and a fresh `updatedAt` timestamp, and saves.
4. **Delete (`deleteTransaction`)**: Asks the user for confirmation, filters out the matching `id`, saves the remaining records, and re-renders the UI.

---

## 10. JavaScript Array Methods Used in ExpenseFlow

Every ES6 array method in this project powers real application behavior:

| Method | Purpose in ExpenseFlow | Example Location |
| :--- | :--- | :--- |
| `forEach()` | Iterates over transactions/categories to append DOM rows and cards | `js/ui.js` |
| `map()` | Immutably updates a matching transaction or category by ID | `js/transactions.js`, `js/budgets.js` |
| `filter()` | Searches, filters by type/category/month, and removes deleted items | `js/filters.js`, `js/transactions.js` |
| `find()` | Retrieves a single transaction, budget, or category by its ID | `js/transactions.js`, `js/budgets.js` |
| `findIndex()` | Verifies a record's position before performing an update | `js/transactions.js`, `js/budgets.js` |
| `reduce()` | Sums total income, total expenses, and category-wise totals | `js/calculations.js` |
| `sort()` | Orders cloned arrays by date, amount, or alphabetical title | `js/filters.js`, `js/calculations.js` |
| `some()` | Checks for duplicate IDs, sample-data presence, or chart activity | `js/transactions.js`, `js/ui.js` |
| `includes()` | Case-insensitive substring matching during search & period checks | `js/filters.js`, `js/reports.js` |

---

## 11. DOM Manipulation & Safe Rendering

ExpenseFlow uses standard Vanilla DOM APIs:
- Selection: `document.getElementById()`, `document.querySelector()`, `document.querySelectorAll()`
- Reading/Updating inputs & labels: `element.value`, `element.textContent`
- Dynamic node creation: `document.createElement()` + `appendChild()`
- State & styling hooks: `classList.add()`, `classList.remove()`, `classList.toggle()`, `dataset`

**Security Best Practice (XSS Prevention)**: Whenever rendering user-provided text (`title`, `description`, `category`, `userName`), ExpenseFlow strictly uses **`element.textContent`** rather than interpolating user input into `innerHTML`.

---

## 12. Event Delegation

Transaction tables and budget grids are re-created whenever data changes. Instead of attaching hundreds of individual `click` listeners to every Edit and Delete button, ExpenseFlow attaches **one listener** to the parent container:

```js
container.addEventListener("click", (event) => {
  const actionBtn = event.target.closest("[data-action]");
  if (!actionBtn) return;

  const { action, id } = actionBtn.dataset;
  if (action === "edit-txn") openTransactionModal(getTransactionById(state.transactions, id));
  if (action === "delete-txn") handleDeleteTransaction(id);
});
```

`event.target.closest("[data-action]")` ensures clicks on the SVG icon *inside* the button still resolve cleanly to the button's `data-action` and `data-id` attributes.

---

## 13. Application Data Flow

```text
User Action (Click / Submit / Filter Change)
   │
   ▼
Event Listener in app.js
   │
   ▼
Domain Function (validate -> transform array immutably)
   │
   ▼
storage.js (JSON.stringify -> localStorage.setItem)
   │
   ▼
State Updated -> renderApp()
   │
   ▼
calculations.js + filters.js -> ui.js rebuilds DOM
```

Because every mutation flows through `state` → `Local Storage` → `renderApp()`, the Dashboard KPIs, Charts, Budgets, and Reports are always 100% synchronized.

---

## 14. Important Functions Reference

- `addTransaction(transactions, rawInput)` — Validates input, generates UUID, saves new entry.
- `updateTransaction(transactions, id, rawInput)` — Preserves ID, updates fields and `updatedAt`.
- `deleteTransaction(transactions, id)` — Removes record by ID and persists.
- `getTransactionById(transactions, id)` — Looks up a single transaction record.
- `calculateTotalIncome()` / `calculateTotalExpenses()` / `calculateBalance()` — Core cash-flow totals.
- `calculateCategoryExpenses()` — Groups expenses by category with percentage shares.
- `calculateBudgetUsage(budget, transactions)` — Computes spent, remaining, percentage, and 80%/100% status.
- `searchTransactions()` / `filterTransactions()` / `sortTransactions()` — Non-destructive query pipeline.
- `exportTransactionsCSV()` — RFC-4180 escaped CSV generator and download trigger.
- `saveTransactions()` / `loadTransactions()` / `saveBudgets()` / `loadBudgets()` / `saveSettings()` / `loadSettings()` — Local Storage persistence API.
- `renderApp()` — Master UI synchronization function.

---

## 15. Future Improvement Ideas

Students extending ExpenseFlow can practice additional concepts by adding:
1. **Recurring Transactions**: Automatically generate monthly rent or salary entries on a schedule.
2. **Split Transactions**: Divide a single receipt across multiple expense categories.
3. **Receipt Attachments**: Store compressed receipt thumbnails or notes using IndexedDB.
4. **Live Currency Conversion**: Fetch exchange rates via `fetch()` when switching currencies.
5. **Keyboard Shortcuts**: Add shortcuts like `N` for New Transaction or `/` to focus Search.
