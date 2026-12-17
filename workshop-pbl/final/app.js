/**
 * ============================================================================
 * ExpenseFlow — 2.5 Hour Live Project-Based Learning (FINAL CODE)
 * ============================================================================
 * Complete reference implementation matching every step in starter/app.js.
 * Zero frameworks, zero libraries — pure ES6+ Vanilla JS + Local Storage.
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

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}${crypto.randomUUID()}`;
  }
  return `${prefix}${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function getTodayISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function formatCurrency(amount, currency = "INR") {
  const locales = { INR: "en-IN", USD: "en-US", EUR: "en-IE" };
  const activeCurrency = locales[currency] ? currency : "INR";
  return new Intl.NumberFormat(locales[activeCurrency], {
    style: "currency",
    currency: activeCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);
}

function formatDate(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "—";
  const [year, month, day] = isoDate.split("-");
  return `${day} ${MONTH_SHORT[Number(month) - 1]} ${year}`;
}

function formatMonthLabel(monthKey) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || "All Time";
  const [year, month] = monthKey.split("-");
  return `${MONTH_SHORT[Number(month) - 1]} ${year}`;
}

/* ============================================================================
 * STEP 2 (0:15 - 0:35): Local Storage Layer & Sample Data
 * ============================================================================ */

function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    return true;
  } catch {
    showToast("Could not save transactions to Local Storage.", "error");
    return false;
  }
}

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBudgets(budgets) {
  try {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
    return true;
  } catch {
    showToast("Could not save budgets to Local Storage.", "error");
    return false;
  }
}

function loadBudgets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    showToast("Could not save settings.", "error");
  }
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const parsed = raw ? JSON.parse(raw) : {};
    return { ...DEFAULT_SETTINGS, ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function loadSampleData() {
  const existingTxnIds = new Set(state.transactions.map((t) => t.id));
  const freshTxns = buildSampleTransactions().filter((t) => !existingTxnIds.has(t.id));

  const existingBudgetKeys = new Set(state.budgets.map((b) => `${b.category}__${b.month}`));
  const freshBudgets = buildSampleBudgets().filter((b) => !existingBudgetKeys.has(`${b.category}__${b.month}`));

  if (freshTxns.length === 0 && freshBudgets.length === 0) {
    showToast("Sample dataset is already loaded.", "info");
    return;
  }

  state.transactions = [...freshTxns, ...state.transactions];
  state.budgets = [...state.budgets, ...freshBudgets];
  saveTransactions(state.transactions);
  saveBudgets(state.budgets);
  renderApp();
  showToast(`Loaded ${freshTxns.length} sample transactions and ${freshBudgets.length} budgets.`, "success");
}

/* ============================================================================
 * STEP 3 (0:35 - 1:00): Pure Calculations & Dashboard Rendering
 * ============================================================================ */

function calculateTotalIncome(transactions) {
  return transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

function calculateTotalExpenses(transactions) {
  return transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

function calculateBalance(transactions) {
  return calculateTotalIncome(transactions) - calculateTotalExpenses(transactions);
}

function calculateSavingsRate(income, expenses) {
  if (income <= 0) return null;
  return ((income - expenses) / income) * 100;
}

function calculateCategoryExpenses(transactions) {
  const expenses = transactions.filter((t) => t.type === "expense");
  const total = calculateTotalExpenses(expenses);
  if (expenses.length === 0) return [];

  const grouped = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0
    }))
    .sort((a, b) => b.amount - a.amount);
}

function syncOverviewMonthSelect() {
  const select = document.getElementById("overview-month-select");
  const months = new Set([getCurrentMonthPrefix()]);
  state.transactions.forEach((t) => {
    if (t.date && t.date.length >= 7) months.add(t.date.slice(0, 7));
  });
  const sortedMonths = Array.from(months).sort((a, b) => b.localeCompare(a));

  select.innerHTML = "";
  sortedMonths.forEach((m) => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = formatMonthLabel(m);
    select.appendChild(opt);
  });
  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = "All Time";
  select.appendChild(allOpt);

  if (![...sortedMonths, "all"].includes(state.overviewMonth)) {
    state.overviewMonth = sortedMonths[0] || "all";
  }
  select.value = state.overviewMonth;
}

function renderMonthlyChart() {
  const container = document.getElementById("monthly-chart-container");
  container.innerHTML = "";

  const months = new Set([getCurrentMonthPrefix(), getPreviousMonthPrefix()]);
  state.transactions.forEach((t) => {
    if (t.date && t.date.length >= 7) months.add(t.date.slice(0, 7));
  });
  const recentMonths = Array.from(months).sort().slice(-6);

  const series = recentMonths.map((m) => {
    const scoped = state.transactions.filter((t) => t.date && t.date.startsWith(m));
    return { month: m, income: calculateTotalIncome(scoped), expenses: calculateTotalExpenses(scoped) };
  });

  if (!series.some((s) => s.income > 0 || s.expenses > 0)) {
    container.innerHTML = `<div class="empty-state"><strong>No monthly chart data</strong>Add transactions or load sample data.</div>`;
    return;
  }

  const maxVal = Math.max(1, ...series.map((s) => Math.max(s.income, s.expenses)));
  const chart = document.createElement("div");
  chart.className = "bar-chart";

  series.forEach((item) => {
    const group = document.createElement("div");
    group.className = "bar-group";

    const cols = document.createElement("div");
    cols.className = "bar-cols";

    const incBar = document.createElement("div");
    incBar.className = "bar bar-inc";
    incBar.style.height = `${Math.max(3, (item.income / maxVal) * 100)}%`;
    incBar.title = `Income: ${formatCurrency(item.income, state.settings.currency)}`;

    const expBar = document.createElement("div");
    expBar.className = "bar bar-exp";
    expBar.style.height = `${Math.max(3, (item.expenses / maxVal) * 100)}%`;
    expBar.title = `Expenses: ${formatCurrency(item.expenses, state.settings.currency)}`;

    cols.appendChild(incBar);
    cols.appendChild(expBar);

    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = formatMonthLabel(item.month);

    group.appendChild(cols);
    group.appendChild(label);
    chart.appendChild(group);
  });

  container.appendChild(chart);
}

function renderCategoryBreakdown(scopedTransactions) {
  const container = document.getElementById("category-chart-container");
  container.innerHTML = "";
  const breakdown = calculateCategoryExpenses(scopedTransactions);

  if (breakdown.length === 0) {
    container.innerHTML = `<div class="empty-state"><strong>No expenses yet</strong>Category bars appear here when expenses are added.</div>`;
    return;
  }

  breakdown.forEach((item) => {
    const wrap = document.createElement("div");

    const top = document.createElement("div");
    top.className = "cat-bar-top";

    const name = document.createElement("strong");
    name.textContent = item.category;

    const val = document.createElement("span");
    val.textContent = `${formatCurrency(item.amount, state.settings.currency)} (${item.percentage.toFixed(1)}%)`;

    top.appendChild(name);
    top.appendChild(val);

    const track = document.createElement("div");
    track.className = "progress-track";
    const fill = document.createElement("div");
    fill.className = "progress-fill expense";
    fill.style.width = `${Math.min(100, Math.max(3, item.percentage))}%`;
    track.appendChild(fill);

    wrap.appendChild(top);
    wrap.appendChild(track);
    container.appendChild(wrap);
  });
}

function renderDashboard() {
  syncOverviewMonthSelect();

  const scoped =
    state.overviewMonth === "all"
      ? state.transactions
      : state.transactions.filter((t) => t.date && t.date.startsWith(state.overviewMonth));

  const income = calculateTotalIncome(scoped);
  const expenses = calculateTotalExpenses(scoped);
  const balance = calculateBalance(scoped);
  const rate = calculateSavingsRate(income, expenses);
  const currency = state.settings.currency;

  const hasSample = state.transactions.some((t) => t.isSample);
  document.getElementById("sample-badge").classList.toggle("hidden", !hasSample);
  document.getElementById("overview-period-text").textContent =
    state.overviewMonth === "all" ? "Lifetime summary" : `Summary for ${formatMonthLabel(state.overviewMonth)}`;

  const balanceEl = document.getElementById("kpi-balance");
  balanceEl.textContent = formatCurrency(balance, currency);
  balanceEl.classList.toggle("text-income", balance > 0);
  balanceEl.classList.toggle("text-expense", balance < 0);

  document.getElementById("kpi-income").textContent = formatCurrency(income, currency);
  document.getElementById("kpi-income-meta").textContent = `${scoped.filter((t) => t.type === "income").length} entries`;
  document.getElementById("kpi-expenses").textContent = formatCurrency(expenses, currency);
  document.getElementById("kpi-expenses-meta").textContent = `${scoped.filter((t) => t.type === "expense").length} entries`;
  document.getElementById("kpi-count").textContent = String(scoped.length);

  document.getElementById("summary-income").textContent = formatCurrency(income, currency);
  document.getElementById("summary-expenses").textContent = formatCurrency(expenses, currency);
  document.getElementById("summary-net").textContent = formatCurrency(balance, currency);
  document.getElementById("summary-savings-rate").textContent = rate === null ? "—" : `${rate.toFixed(1)}%`;

  renderMonthlyChart();
  renderCategoryBreakdown(scoped);

  const recentFive = sortTransactions(state.transactions, "newest").slice(0, 5);
  renderTransactionRows(
    document.getElementById("recent-txns-container"),
    recentFive,
    "No transactions yet",
    "Click '+ Add Transaction' or 'Load Sample Data' to get started."
  );
}

/* ============================================================================
 * STEP 4 (1:00 - 1:30): Transaction CRUD + Safe DOM + Event Delegation
 * ============================================================================ */

function validateTxnInput(raw) {
  const errors = {};
  const title = (raw.title || "").trim();
  const description = (raw.description || "").trim();
  const amount = Number(raw.amount);
  const category = (raw.category || "").trim();
  const date = (raw.date || "").trim();
  const type = raw.type === "income" ? "income" : "expense";

  if (!title) errors.title = "Title is required.";
  if (!Number.isFinite(amount) || amount <= 0) errors.amount = "Amount must be greater than 0.";
  if (!category) errors.category = "Select a category.";
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = "Valid date required.";

  const errMap = [
    ["err-txn-title", "txn-title", errors.title],
    ["err-txn-amount", "txn-amount", errors.amount],
    ["err-txn-category", "txn-category", errors.category],
    ["err-txn-date", "txn-date", errors.date]
  ];
  errMap.forEach(([errId, inputId, msg]) => {
    document.getElementById(errId).textContent = msg || "";
    document.getElementById(inputId).classList.toggle("is-invalid", Boolean(msg));
  });

  if (Object.keys(errors).length > 0) return null;
  return { title, amount: Math.round(amount * 100) / 100, type, category, date, description };
}

function addTransaction(rawInput) {
  const cleaned = validateTxnInput(rawInput);
  if (!cleaned) return false;

  const newTxn = {
    id: generateId("txn_"),
    ...cleaned,
    createdAt: new Date().toISOString(),
    updatedAt: null
  };

  state.transactions = [newTxn, ...state.transactions];
  saveTransactions(state.transactions);
  renderApp();
  showToast("Transaction added!", "success");
  return true;
}

function updateTransaction(id, rawInput) {
  const idx = state.transactions.findIndex((t) => t.id === id);
  if (idx === -1) return false;

  const cleaned = validateTxnInput(rawInput);
  if (!cleaned) return false;

  state.transactions = state.transactions.map((t) =>
    t.id === id ? { ...t, ...cleaned, isSample: false, updatedAt: new Date().toISOString() } : t
  );
  saveTransactions(state.transactions);
  renderApp();
  showToast("Transaction updated!", "success");
  return true;
}

async function deleteTransaction(id) {
  const target = state.transactions.find((t) => t.id === id);
  if (!target) return;

  const ok = await openConfirmDialog("Delete Transaction", `Delete "${target.title}" permanently?`);
  if (!ok) return;

  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveTransactions(state.transactions);
  renderApp();
  showToast("Transaction deleted.", "success");
}

function renderTransactionRows(container, transactions, emptyTitle, emptyDesc) {
  container.innerHTML = "";
  if (transactions.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const strong = document.createElement("strong");
    strong.textContent = emptyTitle;
    const p = document.createElement("span");
    p.textContent = emptyDesc;
    empty.appendChild(strong);
    empty.appendChild(p);
    container.appendChild(empty);
    return;
  }

  // Desktop Table
  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";
  const table = document.createElement("table");
  table.innerHTML = `<thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Type</th><th class="text-right">Amount</th><th class="text-right">Actions</th></tr></thead>`;
  const tbody = document.createElement("tbody");

  // Mobile Cards
  const mobileWrap = document.createElement("div");
  mobileWrap.className = "mobile-cards";

  transactions.forEach((txn) => {
    const sign = txn.type === "income" ? "+" : "-";
    const formattedAmt = `${sign}${formatCurrency(txn.amount, state.settings.currency)}`;

    // Table Row (using textContent for all user-provided fields!)
    const tr = document.createElement("tr");

    const tdTitle = document.createElement("td");
    const titleEl = document.createElement("div");
    titleEl.className = "txn-title";
    titleEl.textContent = txn.title;
    tdTitle.appendChild(titleEl);
    if (txn.isSample) {
      const sBadge = document.createElement("span");
      sBadge.className = "badge badge-sample";
      sBadge.textContent = "Sample";
      tdTitle.appendChild(sBadge);
    }
    if (txn.description) {
      const descEl = document.createElement("div");
      descEl.className = "txn-desc";
      descEl.textContent = txn.description;
      tdTitle.appendChild(descEl);
    }

    const tdCat = document.createElement("td");
    const catBadge = document.createElement("span");
    catBadge.className = "badge badge-neutral";
    catBadge.textContent = txn.category;
    tdCat.appendChild(catBadge);

    const tdDate = document.createElement("td");
    tdDate.textContent = formatDate(txn.date);

    const tdType = document.createElement("td");
    const typeBadge = document.createElement("span");
    typeBadge.className = txn.type === "income" ? "badge badge-income" : "badge badge-expense";
    typeBadge.textContent = txn.type === "income" ? "Income" : "Expense";
    tdType.appendChild(typeBadge);

    const tdAmt = document.createElement("td");
    tdAmt.className = `text-right ${txn.type === "income" ? "text-income" : "text-expense"}`;
    tdAmt.style.fontWeight = "600";
    tdAmt.textContent = formattedAmt;

    const tdActions = document.createElement("td");
    const actionsDiv = document.createElement("div");
    actionsDiv.className = "row-actions";
    actionsDiv.innerHTML = `
      <button class="icon-btn" type="button" data-action="edit-txn" data-id="${txn.id}" title="Edit">✎</button>
      <button class="icon-btn danger" type="button" data-action="delete-txn" data-id="${txn.id}" title="Delete">🗑</button>
    `;
    tdActions.appendChild(actionsDiv);

    tr.appendChild(tdTitle);
    tr.appendChild(tdCat);
    tr.appendChild(tdDate);
    tr.appendChild(tdType);
    tr.appendChild(tdAmt);
    tr.appendChild(tdActions);
    tbody.appendChild(tr);

    // Mobile Card
    const card = document.createElement("article");
    card.className = "mobile-card";
    const row1 = document.createElement("div");
    row1.className = "mobile-card-row";
    const mTitle = document.createElement("strong");
    mTitle.textContent = txn.title;
    const mAmt = document.createElement("strong");
    mAmt.className = txn.type === "income" ? "text-income" : "text-expense";
    mAmt.textContent = formattedAmt;
    row1.appendChild(mTitle);
    row1.appendChild(mAmt);

    const row2 = document.createElement("div");
    row2.className = "mobile-card-row";
    const mMeta = document.createElement("span");
    mMeta.className = "card-subtitle";
    mMeta.textContent = `${txn.category} · ${formatDate(txn.date)}`;
    const mBtns = document.createElement("div");
    mBtns.className = "row-actions";
    mBtns.innerHTML = `
      <button class="icon-btn" type="button" data-action="edit-txn" data-id="${txn.id}" title="Edit">✎</button>
      <button class="icon-btn danger" type="button" data-action="delete-txn" data-id="${txn.id}" title="Delete">🗑</button>
    `;
    row2.appendChild(mMeta);
    row2.appendChild(mBtns);

    card.appendChild(row1);
    card.appendChild(row2);
    mobileWrap.appendChild(card);
  });

  table.appendChild(tbody);
  tableWrap.appendChild(table);
  container.appendChild(tableWrap);
  container.appendChild(mobileWrap);
}

/* ============================================================================
 * STEP 5 (1:30 - 1:55): Search, Filter & Sort Pipeline
 * ============================================================================ */

function searchTransactions(transactions, query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return transactions;

  return transactions.filter((t) => {
    const title = (t.title || "").toLowerCase();
    const cat = (t.category || "").toLowerCase();
    const desc = (t.description || "").toLowerCase();
    return title.includes(q) || cat.includes(q) || desc.includes(q);
  });
}

function filterTransactions(transactions, filters) {
  const m0 = getCurrentMonthPrefix();
  const m1 = getPreviousMonthPrefix();

  return transactions.filter((t) => {
    if (filters.type !== "all" && t.type !== filters.type) return false;
    if (filters.category !== "all" && t.category !== filters.category) return false;
    const txnMonth = (t.date || "").slice(0, 7);
    if (filters.period === "current_month" && txnMonth !== m0) return false;
    if (filters.period === "previous_month" && txnMonth !== m1) return false;
    return true;
  });
}

function sortTransactions(transactions, sortBy) {
  const copy = [...transactions];
  if (sortBy === "oldest") return copy.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  if (sortBy === "highest") return copy.sort((a, b) => b.amount - a.amount);
  if (sortBy === "lowest") return copy.sort((a, b) => a.amount - b.amount);
  if (sortBy === "alpha") return copy.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  return copy.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

function getFilteredTransactions() {
  const searched = searchTransactions(state.transactions, state.filters.search);
  const filtered = filterTransactions(searched, state.filters);
  return sortTransactions(filtered, state.filters.sortBy);
}

/* ============================================================================
 * STEP 6 (1:55 - 2:15): Monthly Budgets & Threshold Warnings
 * ============================================================================ */

function calculateBudgetUsage(budget) {
  const spent = state.transactions
    .filter((t) => {
      if (t.type !== "expense") return false;
      if (!(t.date || "").startsWith(budget.month)) return false;
      return budget.category === "Overall" || t.category === budget.category;
    })
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const limit = Number(budget.amount) || 0;
  const remaining = limit - spent;
  const percentage = limit > 0 ? (spent / limit) * 100 : 0;
  const status = percentage >= 100 ? "exceeded" : percentage >= 80 ? "warning" : "normal";

  return { spent, limit, remaining, percentage, status };
}

function addBudget(category, amount, month) {
  const numericAmount = Number(amount);
  if (!category || !Number.isFinite(numericAmount) || numericAmount <= 0 || !month) {
    showToast("Please enter a valid budget amount and month.", "error");
    return;
  }

  const existing = state.budgets.find((b) => b.category === category && b.month === month);
  if (existing) {
    state.budgets = state.budgets.map((b) =>
      b.id === existing.id ? { ...b, amount: numericAmount, isSample: false } : b
    );
    showToast(`Updated ${category} budget for ${month}.`, "success");
  } else {
    state.budgets = [
      ...state.budgets,
      { id: generateId("budget_"), category, amount: numericAmount, month }
    ];
    showToast(`Saved ${category} budget for ${month}.`, "success");
  }

  state.budgetMonth = month;
  saveBudgets(state.budgets);
  renderApp();
}

async function deleteBudget(id) {
  const target = state.budgets.find((b) => b.id === id);
  if (!target) return;
  const ok = await openConfirmDialog("Delete Budget", `Remove ${target.category} budget for ${target.month}?`);
  if (!ok) return;

  state.budgets = state.budgets.filter((b) => b.id !== id);
  saveBudgets(state.budgets);
  renderApp();
  showToast("Budget deleted.", "success");
}

function renderBudgets() {
  const container = document.getElementById("budgets-list-container");
  container.innerHTML = "";
  const monthBudgets = state.budgets.filter((b) => b.month === state.budgetMonth);

  if (monthBudgets.length === 0) {
    container.innerHTML = `<div class="card empty-state" style="grid-column:1/-1;"><strong>No budgets for ${formatMonthLabel(state.budgetMonth)}</strong>Click '+ Set Budget' or load sample data to track monthly limits.</div>`;
    return;
  }

  monthBudgets.forEach((budget) => {
    const usage = calculateBudgetUsage(budget);
    const card = document.createElement("article");
    card.className = `budget-card ${usage.status === "normal" ? "" : usage.status}`.trim();

    const top = document.createElement("div");
    top.className = "mobile-card-row";
    const title = document.createElement("strong");
    title.textContent = budget.category === "Overall" ? "Overall Monthly Budget" : budget.category;
    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn danger";
    delBtn.type = "button";
    delBtn.dataset.action = "delete-budget";
    delBtn.dataset.id = budget.id;
    delBtn.textContent = "🗑";
    top.appendChild(title);
    top.appendChild(delBtn);

    const track = document.createElement("div");
    track.className = "progress-track";
    const fill = document.createElement("div");
    fill.className = `progress-fill ${usage.status === "exceeded" ? "danger" : usage.status === "warning" ? "warning" : "income"}`;
    fill.style.width = `${Math.min(100, Math.max(0, usage.percentage))}%`;
    track.appendChild(fill);

    const stats = document.createElement("div");
    stats.className = "mobile-card-row";
    stats.style.fontSize = "12px";
    const leftStat = document.createElement("span");
    leftStat.textContent = `Spent: ${formatCurrency(usage.spent, state.settings.currency)}`;
    const rightStat = document.createElement("span");
    rightStat.textContent = `${usage.percentage.toFixed(1)}% of ${formatCurrency(usage.limit, state.settings.currency)}`;
    stats.appendChild(leftStat);
    stats.appendChild(rightStat);

    card.appendChild(top);
    card.appendChild(track);
    card.appendChild(stats);

    if (usage.status === "exceeded") {
      const alert = document.createElement("div");
      alert.className = "budget-alert danger";
      alert.textContent = "Budget Exceeded (100%+)";
      card.appendChild(alert);
    } else if (usage.status === "warning") {
      const alert = document.createElement("div");
      alert.className = "budget-alert warning";
      alert.textContent = "Approaching Limit (80%+)";
      card.appendChild(alert);
    }

    container.appendChild(card);
  });
}

/* ============================================================================
 * STEP 7 (2:15 - 2:30): Theme Toggle, Currency & CSV/JSON Export
 * ============================================================================ */

function toggleTheme() {
  state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
  saveSettings(state.settings);
  applyTheme(state.settings.theme);
  showToast(`Switched to ${state.settings.theme} theme.`, "success");
}

function escapeCSV(val) {
  const s = val === null || val === undefined ? "" : String(val);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportTransactionsCSV(transactions) {
  if (!transactions || transactions.length === 0) {
    showToast("No transactions to export.", "warning");
    return;
  }
  const headers = ["ID", "Title", "Amount", "Type", "Category", "Date", "Description"];
  const rows = transactions.map((t) =>
    [t.id, t.title, t.amount, t.type, t.category, t.date, t.description || ""].map(escapeCSV).join(",")
  );
  triggerDownload([headers.join(","), ...rows].join("\r\n"), `expenseflow-transactions-${getTodayISO()}.csv`, "text/csv;charset=utf-8;");
  showToast(`Exported ${transactions.length} transactions to CSV.`, "success");
}

function exportJSONBackup() {
  const payload = {
    app: "ExpenseFlow-PBL",
    exportedAt: new Date().toISOString(),
    transactions: state.transactions,
    budgets: state.budgets,
    settings: state.settings
  };
  triggerDownload(JSON.stringify(payload, null, 2), `expenseflow-backup-${getTodayISO()}.json`, "application/json");
  showToast("JSON backup downloaded.", "success");
}

async function clearSampleData() {
  const ok = await openConfirmDialog("Remove Sample Data", "Remove sample entries while keeping your own transactions?");
  if (!ok) return;
  state.transactions = state.transactions.filter((t) => !t.isSample);
  state.budgets = state.budgets.filter((b) => !b.isSample);
  saveTransactions(state.transactions);
  saveBudgets(state.budgets);
  renderApp();
  showToast("Sample data removed.", "success");
}

async function clearAllTransactions() {
  if (state.transactions.length === 0) return;
  const ok = await openConfirmDialog("Clear All Transactions", "Delete every transaction permanently?");
  if (!ok) return;
  state.transactions = [];
  saveTransactions([]);
  renderApp();
  showToast("All transactions cleared.", "success");
}

async function clearAllData() {
  const ok = await openConfirmDialog("Reset Everything", "Erase all transactions, budgets, and settings?");
  if (!ok) return;
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  state.transactions = [];
  state.budgets = [];
  state.settings = { ...DEFAULT_SETTINGS };
  renderApp();
  showToast("All application data cleared.", "success");
}

/* ============================================================================
 * Pre-Built UI Utilities & App Wiring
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

  // Overview month selector
  document.getElementById("overview-month-select").addEventListener("change", (e) => {
    state.overviewMonth = e.target.value;
    renderApp();
  });

  // Event delegation for Transaction Edit / Delete buttons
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
