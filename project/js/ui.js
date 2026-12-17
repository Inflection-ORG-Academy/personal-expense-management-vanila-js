/**
 * ui.js
 * All DOM rendering helpers, modals, charts, toast notifications, and confirmation dialogs.
 * User-supplied strings are ALWAYS inserted with `textContent` to prevent XSS/HTML injection.
 */

import {
  calculateBalance,
  calculateBudgetUsage,
  calculateCategoryExpenses,
  calculateMonthlyTotals,
  calculateSavingsRate,
  calculateTotalExpenses,
  calculateTotalIncome,
  getAvailableMonths
} from "./calculations.js";
import { getBudgetsForMonth } from "./budgets.js";
import { getCategoriesByType, getCategoryUsageStats } from "./categories.js";
import { sortTransactions } from "./filters.js";
import { formatCurrency, formatDate, formatMonthLabel } from "./utils.js";

const EDIT_ICON_SVG = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
  </svg>
`;

const DELETE_ICON_SVG = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
    <path d="M10 11v6"></path>
    <path d="M14 11v6"></path>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
  </svg>
`;

const EMPTY_ICON_SVG = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9"></circle>
    <line x1="9" y1="12" x2="15" y2="12"></line>
  </svg>
`;

/**
 * Creates a reusable icon action button with dataset attributes for event delegation.
 */
function createActionButton({ action, id, label, svgMarkup, extraClass = "" }) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `icon-btn ${extraClass}`.trim();
  btn.dataset.action = action;
  btn.dataset.id = id;
  btn.setAttribute("aria-label", label);
  btn.title = label;
  btn.innerHTML = svgMarkup;
  return btn;
}

/**
 * Creates a safe empty-state element.
 */
function createEmptyState(title, description) {
  const wrapper = document.createElement("div");
  wrapper.className = "empty-state";

  const icon = document.createElement("div");
  icon.className = "empty-state-icon";
  icon.innerHTML = EMPTY_ICON_SVG;

  const heading = document.createElement("div");
  heading.className = "empty-state-title";
  heading.textContent = title;

  const desc = document.createElement("p");
  desc.className = "empty-state-desc";
  desc.textContent = description;

  wrapper.appendChild(icon);
  wrapper.appendChild(heading);
  wrapper.appendChild(desc);
  return wrapper;
}

/* -------------------- Theme & Header -------------------- */

export function applyTheme(theme) {
  const resolved = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", resolved);

  const toggleBtn = document.getElementById("theme-toggle-btn");
  const toggleLabel = document.getElementById("theme-toggle-label");
  if (toggleBtn && toggleLabel) {
    toggleBtn.setAttribute("aria-pressed", String(resolved === "dark"));
    toggleLabel.textContent =
      resolved === "dark" ? "Switch to Light" : "Switch to Dark";
  }
}

export function updateSidebarProfile(userName) {
  const nameEl = document.getElementById("sidebar-user-name");
  const avatarEl = document.getElementById("user-avatar-initials");
  const displayName = (userName || "Personal Workspace").trim();

  if (nameEl) {
    nameEl.textContent = displayName;
  }

  if (avatarEl) {
    const words = displayName.split(/\s+/).filter(Boolean);
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`
        : displayName.slice(0, 2);
    avatarEl.textContent = initials.toUpperCase() || "EF";
  }
}

/* -------------------- Toast Notifications -------------------- */

export function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) {
    return;
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", "status");

  const text = document.createElement("span");
  text.textContent = message;

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "toast-close";
  closeBtn.setAttribute("aria-label", "Dismiss notification");
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", () => toast.remove());

  toast.appendChild(text);
  toast.appendChild(closeBtn);
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) {
      toast.remove();
    }
  }, 4000);
}

/* -------------------- Confirmation Dialog -------------------- */

export function openConfirmDialog({
  title = "Confirm Action",
  message = "Are you sure you want to continue?",
  confirmLabel = "Confirm"
}) {
  return new Promise((resolve) => {
    const modal = document.getElementById("confirm-modal");
    const titleEl = document.getElementById("confirm-modal-title");
    const msgEl = document.getElementById("confirm-modal-message");
    const acceptBtn = document.getElementById("confirm-accept-btn");
    const cancelBtn = document.getElementById("confirm-cancel-btn");
    const closeXBtn = document.getElementById("confirm-cancel-x");

    titleEl.textContent = title;
    msgEl.textContent = message;
    acceptBtn.textContent = confirmLabel;
    modal.hidden = false;

    const cleanup = (result) => {
      modal.hidden = true;
      acceptBtn.removeEventListener("click", onAccept);
      cancelBtn.removeEventListener("click", onCancel);
      closeXBtn.removeEventListener("click", onCancel);
      modal.removeEventListener("click", onOverlayClick);
      resolve(result);
    };

    const onAccept = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onOverlayClick = (event) => {
      if (event.target === modal) {
        cleanup(false);
      }
    };

    acceptBtn.addEventListener("click", onAccept);
    cancelBtn.addEventListener("click", onCancel);
    closeXBtn.addEventListener("click", onCancel);
    modal.addEventListener("click", onOverlayClick);
    acceptBtn.focus();
  });
}

/* -------------------- Dropdown Population Helpers -------------------- */

export function populateTransactionCategorySelect(
  selectEl,
  categories,
  type,
  selectedValue = ""
) {
  const scoped = getCategoriesByType(categories, type);
  selectEl.innerHTML = "";

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a category";
  selectEl.appendChild(placeholder);

  scoped.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat.name;
    opt.textContent = cat.name;
    selectEl.appendChild(opt);
  });

  if (selectedValue && scoped.some((cat) => cat.name === selectedValue)) {
    selectEl.value = selectedValue;
  } else {
    selectEl.value = "";
  }
}

export function populateFilterCategorySelect(
  selectEl,
  categories,
  selectedValue = "all"
) {
  selectEl.innerHTML = "";

  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = "All Categories";
  selectEl.appendChild(allOpt);

  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat.name;
    opt.textContent = `${cat.name} (${cat.type === "income" ? "Income" : "Expense"})`;
    selectEl.appendChild(opt);
  });

  const hasSelected = categories.some((c) => c.name === selectedValue);
  selectEl.value = hasSelected ? selectedValue : "all";
}

export function populateBudgetCategorySelect(
  selectEl,
  categories,
  selectedValue = "Overall"
) {
  const expenseCategories = getCategoriesByType(categories, "expense");
  selectEl.innerHTML = "";

  const overallOpt = document.createElement("option");
  overallOpt.value = "Overall";
  overallOpt.textContent = "Overall Monthly Budget (All Expenses)";
  selectEl.appendChild(overallOpt);

  expenseCategories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat.name;
    opt.textContent = cat.name;
    selectEl.appendChild(opt);
  });

  selectEl.value = selectedValue || "Overall";
}

/* -------------------- Shared Chart Builders -------------------- */

export function renderCategoryBars(container, breakdown, currency) {
  container.innerHTML = "";

  if (!breakdown || breakdown.length === 0) {
    container.appendChild(
      createEmptyState(
        "No expense breakdown yet",
        "Add expense transactions for this period to visualize category distribution."
      )
    );
    return;
  }

  breakdown.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cat-bar-item";

    const header = document.createElement("div");
    header.className = "cat-bar-header";

    const nameSpan = document.createElement("span");
    nameSpan.className = "cat-bar-name";
    nameSpan.textContent = item.category;

    const amountSpan = document.createElement("span");
    amountSpan.className = "cat-bar-amount";
    amountSpan.textContent = `${formatCurrency(
      item.amount,
      currency
    )} (${item.percentage.toFixed(1)}%)`;

    header.appendChild(nameSpan);
    header.appendChild(amountSpan);

    const track = document.createElement("div");
    track.className = "progress-track";

    const fill = document.createElement("div");
    fill.className = "progress-fill expense";
    fill.style.width = `${Math.min(100, Math.max(2, item.percentage))}%`;

    track.appendChild(fill);
    row.appendChild(header);
    row.appendChild(track);
    container.appendChild(row);
  });
}

export function renderMonthlyOverviewChart(container, monthlyTotals, currency) {
  container.innerHTML = "";

  const hasAnyValue = monthlyTotals.some((m) => m.income > 0 || m.expenses > 0);
  if (!hasAnyValue) {
    container.appendChild(
      createEmptyState(
        "No monthly activity yet",
        "Add transactions or load sample data to view monthly income vs. expense bars."
      )
    );
    return;
  }

  const maxVal = Math.max(
    1,
    ...monthlyTotals.map((m) => Math.max(m.income, m.expenses))
  );

  const chart = document.createElement("div");
  chart.className = "bar-chart";

  monthlyTotals.forEach((entry) => {
    const group = document.createElement("div");
    group.className = "bar-group";

    const columns = document.createElement("div");
    columns.className = "bar-columns";

    const incBar = document.createElement("div");
    incBar.className = "bar bar-income";
    incBar.style.height = `${Math.max(3, (entry.income / maxVal) * 100)}%`;
    incBar.title = `${formatMonthLabel(entry.month, true)} Income: ${formatCurrency(
      entry.income,
      currency
    )}`;

    const expBar = document.createElement("div");
    expBar.className = "bar bar-expense";
    expBar.style.height = `${Math.max(3, (entry.expenses / maxVal) * 100)}%`;
    expBar.title = `${formatMonthLabel(entry.month, true)} Expenses: ${formatCurrency(
      entry.expenses,
      currency
    )}`;

    columns.appendChild(incBar);
    columns.appendChild(expBar);

    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = formatMonthLabel(entry.month, true);

    group.appendChild(columns);
    group.appendChild(label);
    chart.appendChild(group);
  });

  container.appendChild(chart);
}

export function renderExpenseTrendChart(container, monthlyTrends, currency) {
  container.innerHTML = "";

  const hasExpenses = monthlyTrends.some((m) => m.expenses > 0);
  if (!hasExpenses) {
    container.appendChild(
      createEmptyState(
        "No expense trend data",
        "Record expenses across one or more months to visualize spending trends."
      )
    );
    return;
  }

  const maxExpense = Math.max(1, ...monthlyTrends.map((m) => m.expenses));
  const chart = document.createElement("div");
  chart.className = "bar-chart";

  monthlyTrends.forEach((entry) => {
    const group = document.createElement("div");
    group.className = "bar-group";

    const columns = document.createElement("div");
    columns.className = "bar-columns";

    const bar = document.createElement("div");
    bar.className = "bar bar-single";
    bar.style.height = `${Math.max(3, (entry.expenses / maxExpense) * 100)}%`;
    bar.title = `${formatMonthLabel(entry.month)}: ${formatCurrency(
      entry.expenses,
      currency
    )}`;

    columns.appendChild(bar);

    const valueHint = document.createElement("span");
    valueHint.className = "bar-value-hint";
    valueHint.textContent = entry.expenses > 0 ? Math.round(entry.expenses) : "0";

    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = formatMonthLabel(entry.month, true);

    group.appendChild(columns);
    group.appendChild(valueHint);
    group.appendChild(label);
    chart.appendChild(group);
  });

  container.appendChild(chart);
}

/* -------------------- Transaction Row / Card Builders -------------------- */

function buildTransactionTableRow(txn, settings) {
  const tr = document.createElement("tr");

  // Title + Description + Sample Badge
  const tdTitle = document.createElement("td");
  const titleCell = document.createElement("div");
  titleCell.className = "txn-title-cell";

  const titleRow = document.createElement("div");
  titleRow.className = "txn-title-row";

  const titleSpan = document.createElement("span");
  titleSpan.className = "txn-title-text";
  titleSpan.textContent = txn.title;
  titleRow.appendChild(titleSpan);

  if (txn.isSample) {
    const sampleBadge = document.createElement("span");
    sampleBadge.className = "badge badge-sample";
    sampleBadge.textContent = "Sample";
    titleRow.appendChild(sampleBadge);
  }

  titleCell.appendChild(titleRow);

  if (txn.description) {
    const descSpan = document.createElement("span");
    descSpan.className = "txn-desc-text";
    descSpan.textContent = txn.description;
    titleCell.appendChild(descSpan);
  }
  tdTitle.appendChild(titleCell);

  // Category
  const tdCat = document.createElement("td");
  const catBadge = document.createElement("span");
  catBadge.className = "badge badge-neutral";
  catBadge.textContent = txn.category;
  tdCat.appendChild(catBadge);

  // Date
  const tdDate = document.createElement("td");
  tdDate.textContent = formatDate(txn.date, settings.dateFormat);

  // Type
  const tdType = document.createElement("td");
  const typeBadge = document.createElement("span");
  typeBadge.className =
    txn.type === "income" ? "badge badge-income" : "badge badge-expense";
  typeBadge.textContent = txn.type === "income" ? "Income" : "Expense";
  tdType.appendChild(typeBadge);

  // Amount
  const tdAmount = document.createElement("td");
  tdAmount.className = `amount-cell text-right ${
    txn.type === "income" ? "text-income" : "text-expense"
  }`;
  const sign = txn.type === "income" ? "+" : "-";
  tdAmount.textContent = `${sign}${formatCurrency(txn.amount, settings.currency)}`;

  // Actions
  const tdActions = document.createElement("td");
  const actionsWrap = document.createElement("div");
  actionsWrap.className = "row-actions";
  actionsWrap.appendChild(
    createActionButton({
      action: "edit-txn",
      id: txn.id,
      label: `Edit ${txn.title}`,
      svgMarkup: EDIT_ICON_SVG
    })
  );
  actionsWrap.appendChild(
    createActionButton({
      action: "delete-txn",
      id: txn.id,
      label: `Delete ${txn.title}`,
      svgMarkup: DELETE_ICON_SVG,
      extraClass: "danger"
    })
  );
  tdActions.appendChild(actionsWrap);

  tr.appendChild(tdTitle);
  tr.appendChild(tdCat);
  tr.appendChild(tdDate);
  tr.appendChild(tdType);
  tr.appendChild(tdAmount);
  tr.appendChild(tdActions);
  return tr;
}

function buildMobileTransactionCard(txn, settings) {
  const card = document.createElement("article");
  card.className = "mobile-txn-card";

  const top = document.createElement("div");
  top.className = "mobile-txn-top";

  const left = document.createElement("div");
  left.className = "txn-title-cell";

  const titleRow = document.createElement("div");
  titleRow.className = "txn-title-row";

  const title = document.createElement("span");
  title.className = "txn-title-text";
  title.textContent = txn.title;
  titleRow.appendChild(title);

  if (txn.isSample) {
    const sampleBadge = document.createElement("span");
    sampleBadge.className = "badge badge-sample";
    sampleBadge.textContent = "Sample";
    titleRow.appendChild(sampleBadge);
  }
  left.appendChild(titleRow);

  if (txn.description) {
    const desc = document.createElement("span");
    desc.className = "txn-desc-text";
    desc.textContent = txn.description;
    left.appendChild(desc);
  }

  const amount = document.createElement("span");
  amount.className = `amount-cell ${
    txn.type === "income" ? "text-income" : "text-expense"
  }`;
  amount.textContent = `${txn.type === "income" ? "+" : "-"}${formatCurrency(
    txn.amount,
    settings.currency
  )}`;

  top.appendChild(left);
  top.appendChild(amount);

  const bottom = document.createElement("div");
  bottom.className = "mobile-txn-bottom";

  const meta = document.createElement("div");
  meta.className = "mobile-txn-meta";

  const catBadge = document.createElement("span");
  catBadge.className = "badge badge-neutral";
  catBadge.textContent = txn.category;

  const typeBadge = document.createElement("span");
  typeBadge.className =
    txn.type === "income" ? "badge badge-income" : "badge badge-expense";
  typeBadge.textContent = txn.type === "income" ? "Income" : "Expense";

  const dateText = document.createElement("span");
  dateText.textContent = formatDate(txn.date, settings.dateFormat);

  meta.appendChild(catBadge);
  meta.appendChild(typeBadge);
  meta.appendChild(dateText);

  const actions = document.createElement("div");
  actions.className = "row-actions";
  actions.appendChild(
    createActionButton({
      action: "edit-txn",
      id: txn.id,
      label: `Edit ${txn.title}`,
      svgMarkup: EDIT_ICON_SVG
    })
  );
  actions.appendChild(
    createActionButton({
      action: "delete-txn",
      id: txn.id,
      label: `Delete ${txn.title}`,
      svgMarkup: DELETE_ICON_SVG,
      extraClass: "danger"
    })
  );

  bottom.appendChild(meta);
  bottom.appendChild(actions);

  card.appendChild(top);
  card.appendChild(bottom);
  return card;
}

/**
 * Shared renderer for both Recent Transactions (Dashboard) and the Full Transactions view.
 */
function renderTransactionCollection(container, transactions, settings, emptyTitle, emptyDesc) {
  container.innerHTML = "";

  if (transactions.length === 0) {
    container.appendChild(createEmptyState(emptyTitle, emptyDesc));
    return;
  }

  // Desktop Table
  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";

  const table = document.createElement("table");
  table.className = "data-table";

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  ["Transaction", "Category", "Date", "Type", "Amount", "Actions"].forEach(
    (heading, idx) => {
      const th = document.createElement("th");
      th.textContent = heading;
      if (idx >= 4) {
        th.className = "text-right";
      }
      headRow.appendChild(th);
    }
  );
  thead.appendChild(headRow);

  const tbody = document.createElement("tbody");
  transactions.forEach((txn) => {
    tbody.appendChild(buildTransactionTableRow(txn, settings));
  });

  table.appendChild(thead);
  table.appendChild(tbody);
  tableWrap.appendChild(table);

  // Mobile Cards
  const mobileWrap = document.createElement("div");
  mobileWrap.className = "mobile-txn-cards";
  transactions.forEach((txn) => {
    mobileWrap.appendChild(buildMobileTransactionCard(txn, settings));
  });

  container.appendChild(tableWrap);
  container.appendChild(mobileWrap);
}

/* -------------------- View 1: Dashboard Overview -------------------- */

export function syncOverviewMonthOptions(selectEl, transactions, currentValue) {
  const months = getAvailableMonths(transactions);
  selectEl.innerHTML = "";

  months.forEach((month) => {
    const opt = document.createElement("option");
    opt.value = month;
    opt.textContent = formatMonthLabel(month);
    selectEl.appendChild(opt);
  });

  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = "All Time";
  selectEl.appendChild(allOpt);

  const validValues = [...months, "all"];
  const nextValue = validValues.includes(currentValue)
    ? currentValue
    : months[0] || "all";
  selectEl.value = nextValue;
  return nextValue;
}

export function renderDashboard({ transactions, periodKey, settings }) {
  const scoped =
    periodKey === "all"
      ? transactions
      : transactions.filter(
          (txn) => typeof txn.date === "string" && txn.date.startsWith(periodKey)
        );

  const income = calculateTotalIncome(scoped);
  const expenses = calculateTotalExpenses(scoped);
  const balance = calculateBalance(scoped);
  const savingsRate = calculateSavingsRate(income, expenses);

  const incomeCount = scoped.filter((t) => t.type === "income").length;
  const expenseCount = scoped.filter((t) => t.type === "expense").length;

  // Sample data indicator
  const hasSample = transactions.some((t) => t.isSample);
  const sampleBadge = document.getElementById("overview-sample-badge");
  if (sampleBadge) {
    sampleBadge.classList.toggle("hidden", !hasSample);
  }

  const periodLabel = document.getElementById("overview-period-label");
  if (periodLabel) {
    periodLabel.textContent =
      periodKey === "all"
        ? "Showing lifetime summary across all recorded transactions"
        : `Showing summary for ${formatMonthLabel(periodKey)}`;
  }

  // 4 KPI Cards
  const balanceEl = document.getElementById("kpi-balance-value");
  balanceEl.textContent = formatCurrency(balance, settings.currency);
  balanceEl.classList.toggle("text-income", balance > 0);
  balanceEl.classList.toggle("text-expense", balance < 0);

  document.getElementById("kpi-balance-meta").textContent =
    balance >= 0 ? "Positive net balance" : "Deficit in selected period";

  document.getElementById("kpi-income-value").textContent = formatCurrency(
    income,
    settings.currency
  );
  document.getElementById(
    "kpi-income-meta"
  ).textContent = `${incomeCount} income ${incomeCount === 1 ? "entry" : "entries"}`;

  document.getElementById("kpi-expense-value").textContent = formatCurrency(
    expenses,
    settings.currency
  );
  document.getElementById(
    "kpi-expense-meta"
  ).textContent = `${expenseCount} expense ${expenseCount === 1 ? "entry" : "entries"}`;

  document.getElementById("kpi-count-value").textContent = String(scoped.length);
  document.getElementById("kpi-count-meta").textContent =
    periodKey === "all" ? "Total recorded entries" : "Entries in selected month";

  // Financial Summary Strip
  document.getElementById("summary-income").textContent = formatCurrency(
    income,
    settings.currency
  );
  document.getElementById("summary-expenses").textContent = formatCurrency(
    expenses,
    settings.currency
  );

  const netEl = document.getElementById("summary-net");
  netEl.textContent = formatCurrency(balance, settings.currency);
  netEl.classList.toggle("text-income", balance > 0);
  netEl.classList.toggle("text-expense", balance < 0);

  const rateEl = document.getElementById("summary-savings-rate");
  if (savingsRate === null) {
    rateEl.textContent = "—";
    rateEl.className = "summary-metric-value";
  } else {
    rateEl.textContent = `${savingsRate.toFixed(1)}%`;
    rateEl.className = `summary-metric-value ${
      savingsRate >= 0 ? "text-income" : "text-expense"
    }`;
  }

  // Charts
  const monthlyTotals = calculateMonthlyTotals(transactions, 6);
  renderMonthlyOverviewChart(
    document.getElementById("monthly-overview-chart"),
    monthlyTotals,
    settings.currency
  );

  const categoryBreakdown = calculateCategoryExpenses(scoped);
  renderCategoryBars(
    document.getElementById("overview-category-chart"),
    categoryBreakdown,
    settings.currency
  );

  // Recent 5 Transactions (across all transactions, newest first)
  const latestFive = sortTransactions(transactions, "newest").slice(0, 5);
  renderTransactionCollection(
    document.getElementById("recent-transactions-container"),
    latestFive,
    settings,
    "No transactions recorded yet",
    "Click 'Add Transaction' or load sample data to start tracking your finances."
  );
}

/* -------------------- View 2: Transactions -------------------- */

export function renderTransactionsView({
  filteredTransactions,
  totalTransactionsCount,
  settings
}) {
  const countEl = document.getElementById("txn-records-count");
  const summaryEl = document.getElementById("txn-filtered-net");

  countEl.textContent = `Showing ${filteredTransactions.length} of ${totalTransactionsCount} ${
    totalTransactionsCount === 1 ? "record" : "records"
  }`;

  const net = calculateBalance(filteredTransactions);
  summaryEl.textContent =
    filteredTransactions.length > 0
      ? `Filtered Net: ${formatCurrency(net, settings.currency)}`
      : "";

  const isEmptyDatabase = totalTransactionsCount === 0;
  renderTransactionCollection(
    document.getElementById("transactions-list-container"),
    filteredTransactions,
    settings,
    isEmptyDatabase ? "Your ledger is empty" : "No matching transactions",
    isEmptyDatabase
      ? "Add your first income or expense entry using the Add Transaction button above."
      : "Try adjusting your search query, type filter, category, or date range."
  );
}

/* -------------------- View 3: Categories -------------------- */

function buildCategoryListSection(container, stats, settings) {
  container.innerHTML = "";

  if (stats.length === 0) {
    container.appendChild(
      createEmptyState("No categories yet", "Create a new category to organize transactions.")
    );
    return;
  }

  stats.forEach((cat) => {
    const row = document.createElement("div");
    row.className = "category-row-item";

    const info = document.createElement("div");
    info.className = "category-row-info";

    const titleRow = document.createElement("div");
    titleRow.className = "category-row-title";

    const name = document.createElement("span");
    name.textContent = cat.name;
    titleRow.appendChild(name);

    const badge = document.createElement("span");
    badge.className = cat.isDefault ? "badge badge-neutral" : "badge badge-info";
    badge.textContent = cat.isDefault ? "Default" : "Custom";
    titleRow.appendChild(badge);

    const meta = document.createElement("div");
    meta.className = "category-row-meta";
    meta.textContent = `${cat.count} ${cat.count === 1 ? "transaction" : "transactions"} · ${formatCurrency(
      cat.total,
      settings.currency
    )}`;

    info.appendChild(titleRow);
    info.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "row-actions";

    if (!cat.isDefault) {
      actions.appendChild(
        createActionButton({
          action: "edit-category",
          id: cat.id,
          label: `Edit ${cat.name}`,
          svgMarkup: EDIT_ICON_SVG
        })
      );
      actions.appendChild(
        createActionButton({
          action: "delete-category",
          id: cat.id,
          label: `Delete ${cat.name}`,
          svgMarkup: DELETE_ICON_SVG,
          extraClass: "danger"
        })
      );
    }

    row.appendChild(info);
    row.appendChild(actions);
    container.appendChild(row);
  });
}

export function renderCategoriesView({ categories, transactions, settings }) {
  const expenseStats = getCategoryUsageStats(categories, transactions, "expense");
  const incomeStats = getCategoryUsageStats(categories, transactions, "income");

  document.getElementById("expense-categories-count").textContent = String(
    expenseStats.length
  );
  document.getElementById("income-categories-count").textContent = String(
    incomeStats.length
  );

  buildCategoryListSection(
    document.getElementById("expense-categories-list"),
    expenseStats,
    settings
  );
  buildCategoryListSection(
    document.getElementById("income-categories-list"),
    incomeStats,
    settings
  );
}

/* -------------------- View 4: Budgets -------------------- */

function buildBudgetProgressCard(budget, usage, settings) {
  const card = document.createElement("article");
  card.className = "budget-card";
  if (usage.status === "warning") {
    card.classList.add("budget-warning");
  } else if (usage.status === "exceeded") {
    card.classList.add("budget-exceeded");
  }

  const top = document.createElement("div");
  top.className = "budget-card-top";

  const titleGroup = document.createElement("div");
  const titleRow = document.createElement("div");
  titleRow.className = "txn-title-row";

  const title = document.createElement("h3");
  title.className = "budget-title";
  title.textContent =
    budget.category === "Overall" ? "Overall Monthly Budget" : budget.category;
  titleRow.appendChild(title);

  if (budget.isSample) {
    const sampleBadge = document.createElement("span");
    sampleBadge.className = "badge badge-sample";
    sampleBadge.textContent = "Sample";
    titleRow.appendChild(sampleBadge);
  }

  const pctBadge = document.createElement("span");
  pctBadge.className =
    usage.status === "exceeded"
      ? "badge badge-danger"
      : usage.status === "warning"
      ? "badge badge-warning"
      : "badge badge-income";
  pctBadge.textContent = `${usage.percentage.toFixed(1)}% used`;

  titleGroup.appendChild(titleRow);
  titleGroup.appendChild(pctBadge);

  const actions = document.createElement("div");
  actions.className = "row-actions";
  actions.appendChild(
    createActionButton({
      action: "edit-budget",
      id: budget.id,
      label: `Edit ${budget.category} budget`,
      svgMarkup: EDIT_ICON_SVG
    })
  );
  actions.appendChild(
    createActionButton({
      action: "delete-budget",
      id: budget.id,
      label: `Delete ${budget.category} budget`,
      svgMarkup: DELETE_ICON_SVG,
      extraClass: "danger"
    })
  );

  top.appendChild(titleGroup);
  top.appendChild(actions);

  // Progress Bar
  const track = document.createElement("div");
  track.className = "progress-track";

  const fill = document.createElement("div");
  fill.className = "progress-fill";
  if (usage.status === "exceeded") {
    fill.classList.add("danger");
  } else if (usage.status === "warning") {
    fill.classList.add("warning");
  } else {
    fill.classList.add("income");
  }
  fill.style.width = `${Math.min(100, Math.max(0, usage.percentage))}%`;
  track.appendChild(fill);

  // Stats row
  const stats = document.createElement("div");
  stats.className = "budget-stats-row";

  const spentEl = document.createElement("span");
  spentEl.textContent = `Spent: ${formatCurrency(usage.spent, settings.currency)}`;

  const limitEl = document.createElement("span");
  limitEl.textContent = `Limit: ${formatCurrency(usage.limit, settings.currency)}`;

  const remEl = document.createElement("span");
  remEl.className = usage.remaining < 0 ? "text-expense" : "";
  remEl.textContent =
    usage.remaining >= 0
      ? `Remaining: ${formatCurrency(usage.remaining, settings.currency)}`
      : `Over by: ${formatCurrency(Math.abs(usage.remaining), settings.currency)}`;

  stats.appendChild(spentEl);
  stats.appendChild(remEl);
  stats.appendChild(limitEl);

  card.appendChild(top);
  card.appendChild(track);
  card.appendChild(stats);

  // 80% / 100% Warnings
  if (usage.status === "exceeded") {
    const alert = document.createElement("div");
    alert.className = "budget-alert-banner danger";
    alert.textContent = "Budget Exceeded (100%+): Spending has crossed your monthly limit.";
    card.appendChild(alert);
  } else if (usage.status === "warning") {
    const alert = document.createElement("div");
    alert.className = "budget-alert-banner warning";
    alert.textContent = "Approaching Limit (80%+): Consider slowing spending in this scope.";
    card.appendChild(alert);
  }

  return card;
}

export function renderBudgetsView({ budgets, transactions, month, settings }) {
  document.getElementById("budget-month-label").textContent = `Budgets for ${formatMonthLabel(
    month
  )}`;

  const { overallBudget, categoryBudgets } = getBudgetsForMonth(budgets, month);
  const overallContainer = document.getElementById("overall-budget-container");
  overallContainer.innerHTML = "";

  if (overallBudget) {
    const usage = calculateBudgetUsage(overallBudget, transactions);
    const header = document.createElement("div");
    header.className = "card-header";
    const hWrap = document.createElement("div");
    const hTitle = document.createElement("h2");
    hTitle.className = "card-title";
    hTitle.textContent = "Overall Monthly Expense Budget";
    const hSub = document.createElement("p");
    hSub.className = "card-subtitle";
    hSub.textContent = `Combined expense target for ${formatMonthLabel(month)}`;
    hWrap.appendChild(hTitle);
    hWrap.appendChild(hSub);
    header.appendChild(hWrap);

    overallContainer.appendChild(header);
    overallContainer.appendChild(buildBudgetProgressCard(overallBudget, usage, settings));
  } else {
    const emptyWrap = createEmptyState(
      "No Overall Monthly Budget Set",
      `Set a combined monthly expense ceiling for ${formatMonthLabel(month)} to monitor total spending.`
    );
    const quickBtn = document.createElement("button");
    quickBtn.type = "button";
    quickBtn.className = "btn btn-primary btn-sm";
    quickBtn.dataset.action = "quick-overall-budget";
    quickBtn.textContent = "Set Overall Budget";
    emptyWrap.appendChild(quickBtn);
    overallContainer.appendChild(emptyWrap);
  }

  const catContainer = document.getElementById("category-budgets-container");
  catContainer.innerHTML = "";

  if (categoryBudgets.length === 0) {
    catContainer.appendChild(
      createEmptyState(
        "No category budgets for this month",
        "Click 'Set Budget' to assign monthly spending limits to specific expense categories."
      )
    );
  } else {
    categoryBudgets.forEach((budget) => {
      const usage = calculateBudgetUsage(budget, transactions);
      catContainer.appendChild(buildBudgetProgressCard(budget, usage, settings));
    });
  }
}
