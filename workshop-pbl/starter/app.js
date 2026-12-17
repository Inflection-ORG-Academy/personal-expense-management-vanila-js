/**
 * ============================================================================
 * ExpenseFlow — 2.5 Hour Live Project-Based Learning (STARTER CODE)
 * ============================================================================
 * Instructor & Student Guide:
 *   The HTML & CSS are already built inside index.html.
 *   During the 2.5-hour live session, implement STEP 1 through STEP 7 in order.
 *   After each step, refresh the browser to see the new feature come alive!
 * ============================================================================
 */

/* -------------------- Pre-Built Constants & Sample Dataset -------------------- */

const STORAGE_KEYS = {
  TRANSACTIONS: "expenseflow_pbl_transactions",
  BUDGETS: "expenseflow_pbl_budgets",
  SETTINGS: "expenseflow_pbl_settings"
};

const CATEGORIES = {
  income: ["Salary", "Freelancing", "Business", "Investment Returns", "Gift", "Other Income"],
  expense: ["Food", "Transportation", "Shopping", "Bills", "Education", "Healthcare", "Entertainment", "Rent", "Travel", "Other Expense"]
};

const DEFAULT_SETTINGS = {
  theme: "light",
  currency: "INR"
};

function getCurrentMonthPrefix() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function getPreviousMonthPrefix() {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function buildSampleTransactions() {
  const m0 = getCurrentMonthPrefix();
  const m1 = getPreviousMonthPrefix();
  return [
    { id: "sample_1", title: "Monthly Salary", amount: 65000, type: "income", category: "Salary", date: `${m0}-01`, description: "Primary salary", isSample: true },
    { id: "sample_2", title: "UI Freelance Sprint", amount: 14500, type: "income", category: "Freelancing", date: `${m0}-06`, description: "Landing page work", isSample: true },
    { id: "sample_3", title: "Apartment Rent", amount: 16500, type: "expense", category: "Rent", date: `${m0}-02`, description: "Monthly rent", isSample: true },
    { id: "sample_4", title: "Supermarket Groceries", amount: 3450, type: "expense", category: "Food", date: `${m0}-04`, description: "Fresh produce", isSample: true },
    { id: "sample_5", title: "Electricity & Fiber", amount: 2680, type: "expense", category: "Bills", date: `${m0}-05`, description: "Utilities", isSample: true },
    { id: "sample_6", title: "Metro & Fuel", amount: 1850, type: "expense", category: "Transportation", date: `${m0}-08`, description: "Commute pass", isSample: true },
    { id: "sample_7", title: "JS Architecture Course", amount: 2499, type: "expense", category: "Education", date: `${m0}-09`, description: "Workshop", isSample: true },
    { id: "sample_8", title: "Winter Jacket", amount: 4200, type: "expense", category: "Shopping", date: `${m0}-10`, description: "Apparel", isSample: true },
    { id: "sample_9", title: "Dental Checkup", amount: 1400, type: "expense", category: "Healthcare", date: `${m0}-12`, description: "Clinic visit", isSample: true },
    { id: "sample_10", title: "Cinema & Dinner", amount: 1650, type: "expense", category: "Entertainment", date: `${m0}-14`, description: "Weekend outing", isSample: true },
    { id: "sample_11", title: "Last Month Salary", amount: 65000, type: "income", category: "Salary", date: `${m1}-01`, description: "Monthly pay", isSample: true },
    { id: "sample_12", title: "Last Month Rent & Food", amount: 22300, type: "expense", category: "Rent", date: `${m1}-03`, description: "Living costs", isSample: true }
  ];
}

function buildSampleBudgets() {
  const m0 = getCurrentMonthPrefix();
  return [
    { id: "sample_b1", category: "Overall", amount: 40000, month: m0, isSample: true },
    { id: "sample_b2", category: "Food", amount: 4000, month: m0, isSample: true },
    { id: "sample_b3", category: "Shopping", amount: 4000, month: m0, isSample: true }
  ];
}

/* ============================================================================
 * STEP 1 (0:00 - 0:15): Application State & Formatting Helpers
 * Concepts: State objects, crypto.randomUUID(), Intl.NumberFormat, Dates
 * ============================================================================ */

const state = {
  activeView: "overview",
  transactions: [],
  budgets: [],
  settings: { ...DEFAULT_SETTINGS },
  overviewMonth: getCurrentMonthPrefix(),
  budgetMonth: getCurrentMonthPrefix(),
  filters: {
    search: "",
    type: "all",
    category: "all",
    period: "all",
    sortBy: "newest"
  }
};

function generateId(prefix = "txn_") {
  // TODO [STEP 1.1]: Return a unique ID using crypto.randomUUID()
  return `${prefix}${Date.now()}`;
}

function getTodayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function formatCurrency(amount, currency = "INR") {
  // TODO [STEP 1.2]: Format `amount` cleanly with Intl.NumberFormat for INR / USD / EUR
  return `${currency} ${Number(amount || 0).toFixed(2)}`;
}

function formatDate(isoDate) {
  // TODO [STEP 1.3]: Convert "YYYY-MM-DD" into a readable date like "16 Dec 2026"
  return isoDate || "—";
}

/* ============================================================================
 * STEP 2 (0:15 - 0:35): Local Storage Layer & Sample Data
 * Concepts: localStorage, JSON.stringify(), JSON.parse(), try/catch
 * ============================================================================ */

function saveTransactions(transactions) {
  // TODO [STEP 2.1]: Stringify and save transactions under STORAGE_KEYS.TRANSACTIONS
}

function loadTransactions() {
  // TODO [STEP 2.2]: Load & JSON.parse() transactions safely (return [] if missing/invalid)
  return [];
}

function saveBudgets(budgets) {
  // TODO [STEP 2.3]: Stringify and save budgets under STORAGE_KEYS.BUDGETS
}

function loadBudgets() {
  // TODO [STEP 2.4]: Load & JSON.parse() budgets safely
  return [];
}

function saveSettings(settings) {
  // TODO [STEP 2.5]: Save settings object to STORAGE_KEYS.SETTINGS
}

function loadSettings() {
  // TODO [STEP 2.6]: Load settings merged with DEFAULT_SETTINGS
  return { ...DEFAULT_SETTINGS };
}

function loadSampleData() {
  // TODO [STEP 2.7]: Merge buildSampleTransactions() and buildSampleBudgets() without duplicating IDs, save, and call renderApp()
  showToast("Implement loadSampleData() in STEP 2!", "warning");
}

/* ============================================================================
 * STEP 3 (0:35 - 1:00): Pure Calculations & Dashboard Rendering
 * Concepts: filter(), reduce(), map(), sort(), DOM textContent updates
 * ============================================================================ */

function calculateTotalIncome(transactions) {
  // TODO [STEP 3.1]: Use .filter() and .reduce() to sum income amounts
  return 0;
}

function calculateTotalExpenses(transactions) {
  // TODO [STEP 3.2]: Use .filter() and .reduce() to sum expense amounts
  return 0;
}

function calculateBalance(transactions) {
  // TODO [STEP 3.3]: Income minus Expenses
  return 0;
}

function calculateSavingsRate(income, expenses) {
  // TODO [STEP 3.4]: Return percentage when income > 0, otherwise null
  return null;
}

function calculateCategoryExpenses(transactions) {
  // TODO [STEP 3.5]: Group expense transactions by category and compute percentage share
  return [];
}

function renderDashboard() {
  // TODO [STEP 3.6]: Compute period KPIs, Financial Summary, Monthly Bars, Category Bars, and Recent 5 Transactions
  document.getElementById("kpi-balance").textContent = formatCurrency(0, state.settings.currency);
  document.getElementById("kpi-income").textContent = formatCurrency(0, state.settings.currency);
  document.getElementById("kpi-expenses").textContent = formatCurrency(0, state.settings.currency);
  document.getElementById("kpi-count").textContent = "0";
}

/* ============================================================================
 * STEP 4 (1:00 - 1:30): Transaction CRUD + Safe DOM + Event Delegation
 * Concepts: createElement, appendChild, textContent, find, findIndex, map, filter, closest
 * ============================================================================ */

function addTransaction(rawInput) {
  // TODO [STEP 4.1]: Validate title, amount > 0, category, date; create object; saveTransactions(); renderApp()
  showToast("Implement addTransaction() in STEP 4!", "warning");
  return false;
}

function updateTransaction(id, rawInput) {
  // TODO [STEP 4.2]: Validate input, update matching record using .map(), saveTransactions(), renderApp()
  return false;
}

function deleteTransaction(id) {
  // TODO [STEP 4.3]: Confirm deletion with openConfirmDialog(), remove via .filter(), saveTransactions(), renderApp()
}

function renderTransactionRows(container, transactions, emptyTitle, emptyDesc) {
  // TODO [STEP 4.4]: Render desktop table + mobile cards safely using createElement() and textContent
  container.innerHTML = `<div class="empty-state"><strong>${emptyTitle}</strong>${emptyDesc}</div>`;
}

/* ============================================================================
 * STEP 5 (1:30 - 1:55): Search, Filter & Sort Pipeline
 * Concepts: Non-destructive derived arrays, includes(), filter(), [...arr].sort()
 * ============================================================================ */

function searchTransactions(transactions, query) {
  // TODO [STEP 5.1]: Case-insensitive search across title, category, description using .includes()
  return transactions;
}

function filterTransactions(transactions, filters) {
  // TODO [STEP 5.2]: Filter by type, category, and period (all / current_month / previous_month)
  return transactions;
}

function sortTransactions(transactions, sortBy) {
  // TODO [STEP 5.3]: Return a NEW sorted array for newest, oldest, highest, lowest, alpha
  return transactions;
}

function getFilteredTransactions() {
  const searched = searchTransactions(state.transactions, state.filters.search);
  const filtered = filterTransactions(searched, state.filters);
  return sortTransactions(filtered, state.filters.sortBy);
}

/* ============================================================================
 * STEP 6 (1:55 - 2:15): Monthly Budgets & Threshold Warnings
 * Concepts: Expense-only filtering, percentage math, 80% & 100% alert classes
 * ============================================================================ */

function calculateBudgetUsage(budget) {
  // TODO [STEP 6.1]: Sum expense transactions matching budget.month (and budget.category or "Overall")
  return { spent: 0, limit: budget.amount, remaining: budget.amount, percentage: 0, status: "normal" };
}

function addBudget(category, amount, month) {
  // TODO [STEP 6.2]: Add or update budget for (category, month), saveBudgets(), renderApp()
  showToast("Implement addBudget() in STEP 6!", "warning");
}

function deleteBudget(id) {
  // TODO [STEP 6.3]: Delete budget by id with .filter(), saveBudgets(), renderApp()
}

function renderBudgets() {
  // TODO [STEP 6.4]: Render budget cards for state.budgetMonth with 80% warning & 100% exceeded banners
  const container = document.getElementById("budgets-list-container");
  container.innerHTML = `<div class="card empty-state" style="grid-column:1/-1;"><strong>No budgets loaded</strong>Implement STEP 6 to track monthly limits.</div>`;
}

/* ============================================================================
 * STEP 7 (2:15 - 2:30): Theme Toggle, Currency & CSV/JSON Export
 * Concepts: dataset/attributes, Blob downloads, CSV escaping
 * ============================================================================ */

function toggleTheme() {
  // TODO [STEP 7.1]: Switch between "light" and "dark", saveSettings(), applyTheme()
}

function exportTransactionsCSV(transactions) {
  // TODO [STEP 7.2]: Build CSV rows with proper quote escaping and trigger file download
  showToast("Implement exportTransactionsCSV() in STEP 7!", "warning");
}

function exportJSONBackup() {
  // TODO [STEP 7.3]: Download JSON snapshot of transactions, budgets, and settings
  showToast("Implement exportJSONBackup() in STEP 7!", "warning");
}

function clearSampleData() {
  // TODO [STEP 7.4]: Remove only transactions & budgets with isSample === true, save, and call renderApp()
  showToast("Implement clearSampleData() in STEP 7!", "warning");
}

function clearAllTransactions() {
  // TODO [STEP 7.5]: Confirm, clear state.transactions = [], saveTransactions([]), and call renderApp()
  showToast("Implement clearAllTransactions() in STEP 7!", "warning");
}

function clearAllData() {
  // TODO [STEP 7.6]: Confirm, clear Local Storage keys, reset state, and re-render
  showToast("Implement clearAllData() in STEP 7!", "warning");
}

/* ============================================================================
 * Pre-Built UI Utilities & App Wiring (Ready for Live Session!)
 * ============================================================================ */

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme === "dark" ? "dark" : "light");
}

function showToast(message, type = "info") {
  const stack = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function openConfirmDialog(title, message) {
  return new Promise((resolve) => {
    const modal = document.getElementById("confirm-modal");
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-message").textContent = message;
    modal.hidden = false;

    const okBtn = document.getElementById("confirm-ok-btn");
    const cancelBtn = document.getElementById("confirm-cancel-btn");
    const done = (ans) => {
      modal.hidden = true;
      okBtn.removeEventListener("click", onOk);
      cancelBtn.removeEventListener("click", onCancel);
      resolve(ans);
    };
    const onOk = () => done(true);
    const onCancel = () => done(false);
    okBtn.addEventListener("click", onOk);
    cancelBtn.addEventListener("click", onCancel);
  });
}

function populateTxnCategoryDropdown(type, selected = "") {
  const select = document.getElementById("txn-category");
  select.innerHTML = `<option value="">Select category</option>`;
  (CATEGORIES[type] || CATEGORIES.expense).forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });
  if (selected) select.value = selected;
}

function populateFilterCategories() {
  const select = document.getElementById("txn-category-filter");
  const current = select.value || "all";
  select.innerHTML = `<option value="all">All Categories</option>`;
  [...CATEGORIES.income, ...CATEGORIES.expense].forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });
  select.value = current;
}

function populateBudgetCategories() {
  const select = document.getElementById("budget-category");
  select.innerHTML = `<option value="Overall">Overall Monthly Budget</option>`;
  CATEGORIES.expense.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });
}

function openTransactionModal(txnToEdit = null) {
  const modal = document.getElementById("txn-modal");
  const form = document.getElementById("txn-form");
  form.reset();
  document.querySelectorAll(".field-error").forEach((e) => (e.textContent = ""));
  document.querySelectorAll(".is-invalid").forEach((e) => e.classList.remove("is-invalid"));

  if (txnToEdit) {
    document.getElementById("txn-modal-title").textContent = "Edit Transaction";
    document.getElementById("txn-submit-btn").textContent = "Update Transaction";
    document.getElementById("txn-id").value = txnToEdit.id;
    form.querySelector(`input[name="txn-type"][value="${txnToEdit.type}"]`).checked = true;
    document.getElementById("txn-title").value = txnToEdit.title;
    document.getElementById("txn-amount").value = txnToEdit.amount;
    document.getElementById("txn-date").value = txnToEdit.date;
    document.getElementById("txn-description").value = txnToEdit.description || "";
    populateTxnCategoryDropdown(txnToEdit.type, txnToEdit.category);
  } else {
    document.getElementById("txn-modal-title").textContent = "Add Transaction";
    document.getElementById("txn-submit-btn").textContent = "Save Transaction";
    document.getElementById("txn-id").value = "";
    document.getElementById("txn-date").value = getTodayISO();
    populateTxnCategoryDropdown("expense");
  }
  modal.hidden = false;
}

function navigateTo(view) {
  state.activeView = view;
  document.querySelectorAll(".nav-item").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));
  document.querySelectorAll(".view-section").forEach((sec) => sec.classList.toggle("active", sec.id === `view-${view}`));
  const titles = {
    overview: ["Overview", "Cash flow summary and recent activity"],
    transactions: ["Transactions", "Search, filter, sort, and manage entries"],
    budgets: ["Budgets", "Monthly limits and 80% / 100% alerts"],
    settings: ["Settings", "Theme, currency, sample data, and backups"]
  };
  document.getElementById("page-title").textContent = titles[view][0];
  document.getElementById("page-subtitle").textContent = titles[view][1];
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-backdrop").classList.remove("visible");
  renderApp();
}

function renderApp() {
  applyTheme(state.settings.theme);
  document.getElementById("header-date").textContent = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  populateFilterCategories();
  renderDashboard();

  const filtered = getFilteredTransactions();
  document.getElementById("txn-count-label").textContent = `Showing ${filtered.length} of ${state.transactions.length} records`;
  renderTransactionRows(
    document.getElementById("all-txns-container"),
    filtered,
    "No transactions found",
    "Add a transaction or load sample data to begin."
  );

  renderBudgets();
  document.getElementById("setting-currency").value = state.settings.currency;
}

function bindEvents() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.view));
  });

  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebar-backdrop").classList.add("visible");
  });
  document.getElementById("sidebar-close-btn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-backdrop").classList.remove("visible");
  });
  document.getElementById("sidebar-backdrop").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-backdrop").classList.remove("visible");
  });

  document.getElementById("open-add-txn-btn").addEventListener("click", () => openTransactionModal(null));
  document.getElementById("view-all-btn").addEventListener("click", () => navigateTo("transactions"));
  document.getElementById("load-sample-btn").addEventListener("click", loadSampleData);
  document.getElementById("settings-sample-btn").addEventListener("click", loadSampleData);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.closeModal).hidden = true;
    });
  });

  document.querySelectorAll('input[name="txn-type"]').forEach((radio) => {
    radio.addEventListener("change", (e) => populateTxnCategoryDropdown(e.target.value));
  });

  document.getElementById("txn-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("txn-id").value;
    const payload = {
      type: document.querySelector('input[name="txn-type"]:checked').value,
      title: document.getElementById("txn-title").value,
      amount: document.getElementById("txn-amount").value,
      date: document.getElementById("txn-date").value,
      category: document.getElementById("txn-category").value,
      description: document.getElementById("txn-description").value
    };
    const ok = id ? updateTransaction(id, payload) : addTransaction(payload);
    if (ok) document.getElementById("txn-modal").hidden = true;
  });

  // Search, Filters & Sort
  document.getElementById("global-search-input").addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    document.getElementById("txn-search-input").value = e.target.value;
    if (e.target.value.trim() && state.activeView !== "transactions") navigateTo("transactions");
    else renderApp();
  });
  document.getElementById("txn-search-input").addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    renderApp();
  });
  document.getElementById("txn-type-filter").addEventListener("change", (e) => { state.filters.type = e.target.value; renderApp(); });
  document.getElementById("txn-category-filter").addEventListener("change", (e) => { state.filters.category = e.target.value; renderApp(); });
  document.getElementById("txn-period-filter").addEventListener("change", (e) => { state.filters.period = e.target.value; renderApp(); });
  document.getElementById("txn-sort-select").addEventListener("change", (e) => { state.filters.sortBy = e.target.value; renderApp(); });
  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    state.filters = { search: "", type: "all", category: "all", period: "all", sortBy: "newest" };
    document.getElementById("txn-search-input").value = "";
    document.getElementById("global-search-input").value = "";
    document.getElementById("txn-type-filter").value = "all";
    document.getElementById("txn-category-filter").value = "all";
    document.getElementById("txn-period-filter").value = "all";
    document.getElementById("txn-sort-select").value = "newest";
    renderApp();
  });

  // Budgets
  document.getElementById("budget-month-input").value = state.budgetMonth;
  document.getElementById("budget-month-input").addEventListener("change", (e) => {
    state.budgetMonth = e.target.value || getCurrentMonthPrefix();
    renderApp();
  });
  document.getElementById("open-add-budget-btn").addEventListener("click", () => {
    populateBudgetCategories();
    document.getElementById("budget-month").value = state.budgetMonth;
    document.getElementById("budget-amount").value = "";
    document.getElementById("budget-modal").hidden = false;
  });
  document.getElementById("budget-form").addEventListener("submit", (e) => {
    e.preventDefault();
    addBudget(
      document.getElementById("budget-category").value,
      document.getElementById("budget-amount").value,
      document.getElementById("budget-month").value
    );
    document.getElementById("budget-modal").hidden = true;
  });

  // Overview month selector
  document.getElementById("overview-month-select").addEventListener("change", (e) => {
    state.overviewMonth = e.target.value;
    renderApp();
  });

  // Event delegation for Transaction Edit / Delete buttons (STEP 4)
  const handleTxnClick = (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "edit-txn") {
      const target = state.transactions.find((t) => t.id === id);
      if (target) openTransactionModal(target);
    } else if (action === "delete-txn") {
      deleteTransaction(id);
    }
  };
  document.getElementById("recent-txns-container").addEventListener("click", handleTxnClick);
  document.getElementById("all-txns-container").addEventListener("click", handleTxnClick);

  // Event delegation for Budget Delete button (STEP 6)
  document.getElementById("budgets-list-container").addEventListener("click", (e) => {
    const btn = e.target.closest('[data-action="delete-budget"]');
    if (btn) deleteBudget(btn.dataset.id);
  });

  // Settings & Export
  document.getElementById("theme-toggle-btn").addEventListener("click", toggleTheme);
  document.getElementById("setting-currency").addEventListener("change", (e) => {
    state.settings.currency = e.target.value;
    saveSettings(state.settings);
    renderApp();
  });
  document.getElementById("clear-all-txns-btn").addEventListener("click", clearAllTransactions);
  document.getElementById("settings-clear-sample-btn").addEventListener("click", clearSampleData);
  document.getElementById("export-csv-btn").addEventListener("click", () => exportTransactionsCSV(getFilteredTransactions()));
  document.getElementById("settings-csv-btn").addEventListener("click", () => exportTransactionsCSV(state.transactions));
  document.getElementById("settings-json-export-btn").addEventListener("click", exportJSONBackup);
  document.getElementById("settings-reset-btn").addEventListener("click", clearAllData);
}

function initApp() {
  state.transactions = loadTransactions();
  state.budgets = loadBudgets();
  state.settings = loadSettings();
  bindEvents();
  renderApp();
}

document.addEventListener("DOMContentLoaded", initApp);
