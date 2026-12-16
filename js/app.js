/**
 * app.js
 * Main application controller for ExpenseFlow.
 * Coordinates state, Local Storage persistence, navigation, event delegation,
 * modals, and full UI re-rendering via renderApp().
 */

import {
  clearAllStorage,
  createSampleBudgets,
  createSampleTransactions,
  detectCorruptedStorageKeys,
  loadBudgets,
  loadCategories,
  loadSettings,
  loadTransactions,
  saveBudgets,
  saveCategories,
  saveSettings,
  saveTransactions,
  validateImportedBackup
} from "./storage.js";
import {
  addTransaction,
  clearAllTransactions,
  clearSampleTransactions,
  deleteTransaction,
  exportTransactionsCSV,
  getTransactionById,
  updateTransaction
} from "./transactions.js";
import { getFilteredSortedTransactions } from "./filters.js";
import {
  addBudget,
  clearSampleBudgets,
  deleteBudget,
  getBudgetById,
  updateBudget
} from "./budgets.js";
import {
  addCategory,
  deleteCategory,
  getCategoryById,
  updateCategory
} from "./categories.js";
import { renderReportsView, syncReportMonthOptions } from "./reports.js";
import {
  applyTheme,
  openConfirmDialog,
  populateBudgetCategorySelect,
  populateFilterCategorySelect,
  populateTransactionCategorySelect,
  renderBudgetsView,
  renderCategoriesView,
  renderCategoryBars,
  renderDashboard,
  renderExpenseTrendChart,
  renderTransactionsView,
  showToast,
  syncOverviewMonthOptions,
  updateSidebarProfile
} from "./ui.js";
import { getCurrentMonthISO, getTodayISO } from "./utils.js";

/* -------------------- Page Metadata -------------------- */
const VIEW_META = {
  overview: {
    title: "Overview",
    description: "Track your cash flow, balances, and recent activity."
  },
  transactions: {
    title: "Transactions",
    description: "Search, filter, sort, and manage every income and expense record."
  },
  categories: {
    title: "Categories",
    description: "Organize spending and income streams into clean categories."
  },
  budgets: {
    title: "Budgets",
    description: "Set monthly spending caps and monitor 80% and 100% alerts."
  },
  reports: {
    title: "Reports",
    description: "Analyze monthly trends, top expenses, and savings performance."
  },
  settings: {
    title: "Settings",
    description: "Customize theme, currency, date format, and JSON/CSV backups."
  }
};

/* -------------------- Application State -------------------- */
const state = {
  activeView: "overview",
  transactions: [],
  budgets: [],
  categories: [],
  settings: null,
  overviewPeriod: getCurrentMonthISO(),
  budgetMonth: getCurrentMonthISO(),
  reportPeriod: getCurrentMonthISO(),
  filters: {
    search: "",
    type: "all",
    category: "all",
    period: "all",
    customMonth: getCurrentMonthISO(),
    dateFrom: "",
    dateTo: "",
    sortBy: "newest"
  }
};

/* -------------------- Navigation & Drawer -------------------- */

function setMobileSidebarOpen(isOpen) {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  const menuBtn = document.getElementById("mobile-menu-btn");

  sidebar.classList.toggle("open", isOpen);
  backdrop.classList.toggle("visible", isOpen);
  menuBtn.setAttribute("aria-expanded", String(isOpen));
}

function navigateTo(viewName) {
  if (!VIEW_META[viewName]) {
    return;
  }

  state.activeView = viewName;

  document.querySelectorAll(".nav-item").forEach((item) => {
    const isActive = item.dataset.view === viewName;
    item.classList.toggle("active", isActive);
    if (isActive) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  });

  document.querySelectorAll(".view-section").forEach((section) => {
    section.classList.toggle("active", section.id === `view-${viewName}`);
  });

  document.getElementById("page-title").textContent = VIEW_META[viewName].title;
  document.getElementById("page-description").textContent =
    VIEW_META[viewName].description;

  setMobileSidebarOpen(false);
  renderApp();
}

/* -------------------- Master Render Function -------------------- */

export function renderApp() {
  applyTheme(state.settings.theme);
  updateSidebarProfile(state.settings.userName);

  // Keep Header Date Formatted Consistently
  const headerDateEl = document.getElementById("header-current-date");
  if (headerDateEl) {
    headerDateEl.textContent = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  // Sync Overview Month Selector & Render Dashboard
  const overviewSelect = document.getElementById("overview-month-select");
  state.overviewPeriod = syncOverviewMonthOptions(
    overviewSelect,
    state.transactions,
    state.overviewPeriod
  );
  renderDashboard({
    transactions: state.transactions,
    periodKey: state.overviewPeriod,
    settings: state.settings
  });

  // Sync Transactions Filter Dropdowns & Render Filtered List
  populateFilterCategorySelect(
    document.getElementById("txn-category-filter"),
    state.categories,
    state.filters.category
  );
  const filteredTransactions = getFilteredSortedTransactions(
    state.transactions,
    state.filters
  );
  renderTransactionsView({
    filteredTransactions,
    totalTransactionsCount: state.transactions.length,
    settings: state.settings
  });

  // Render Categories
  renderCategoriesView({
    categories: state.categories,
    transactions: state.transactions,
    settings: state.settings
  });

  // Render Budgets
  const budgetMonthInput = document.getElementById("budget-month-input");
  budgetMonthInput.value = state.budgetMonth;
  renderBudgetsView({
    budgets: state.budgets,
    transactions: state.transactions,
    month: state.budgetMonth,
    settings: state.settings
  });

  // Sync Reports Month Selector & Render Reports
  const reportSelect = document.getElementById("report-month-select");
  state.reportPeriod = syncReportMonthOptions(
    reportSelect,
    state.transactions,
    state.reportPeriod
  );
  renderReportsView({
    transactions: state.transactions,
    periodKey: state.reportPeriod,
    settings: state.settings,
    renderCategoryBars,
    renderTrendChart: renderExpenseTrendChart
  });

  // Sync Settings Form Fields
  document.getElementById("setting-user-name").value =
    state.settings.userName || "Personal Workspace";
  document.getElementById("setting-currency").value = state.settings.currency;
  document.getElementById("setting-date-format").value = state.settings.dateFormat;
}

/* -------------------- Modal Helpers -------------------- */

function clearFormErrors(formEl) {
  formEl.querySelectorAll(".field-error").forEach((el) => {
    el.textContent = "";
  });
  formEl.querySelectorAll(".is-invalid").forEach((el) => {
    el.classList.remove("is-invalid");
  });
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.hidden = true;
  }
}

function openTransactionModal(transactionToEdit = null) {
  const modal = document.getElementById("transaction-modal");
  const form = document.getElementById("transaction-form");
  const titleEl = document.getElementById("txn-modal-title");
  const submitBtn = document.getElementById("txn-submit-btn");

  clearFormErrors(form);
  form.reset();

  const idInput = document.getElementById("txn-id");
  const titleInput = document.getElementById("txn-title");
  const amountInput = document.getElementById("txn-amount");
  const dateInput = document.getElementById("txn-date");
  const categorySelect = document.getElementById("txn-category");
  const descInput = document.getElementById("txn-description");

  if (transactionToEdit) {
    titleEl.textContent = "Edit Transaction";
    submitBtn.textContent = "Update Transaction";
    idInput.value = transactionToEdit.id;

    const typeRadio = form.querySelector(
      `input[name="txn-type"][value="${transactionToEdit.type}"]`
    );
    if (typeRadio) {
      typeRadio.checked = true;
    }

    titleInput.value = transactionToEdit.title;
    amountInput.value = String(transactionToEdit.amount);
    dateInput.value = transactionToEdit.date;
    descInput.value = transactionToEdit.description || "";

    populateTransactionCategorySelect(
      categorySelect,
      state.categories,
      transactionToEdit.type,
      transactionToEdit.category
    );
  } else {
    titleEl.textContent = "Add Transaction";
    submitBtn.textContent = "Save Transaction";
    idInput.value = "";
    dateInput.value = getTodayISO();

    const defaultType = "expense";
    const typeRadio = form.querySelector(
      `input[name="txn-type"][value="${defaultType}"]`
    );
    if (typeRadio) {
      typeRadio.checked = true;
    }

    populateTransactionCategorySelect(
      categorySelect,
      state.categories,
      defaultType
    );
  }

  modal.hidden = false;
  titleInput.focus();
}

function openBudgetModal(budgetToEdit = null, presetCategory = "Overall") {
  const modal = document.getElementById("budget-modal");
  const form = document.getElementById("budget-form");
  const titleEl = document.getElementById("budget-modal-title");
  const submitBtn = document.getElementById("budget-submit-btn");

  clearFormErrors(form);
  form.reset();

  const idInput = document.getElementById("budget-id");
  const categorySelect = document.getElementById("budget-category");
  const amountInput = document.getElementById("budget-amount");
  const monthInput = document.getElementById("budget-month");

  if (budgetToEdit) {
    titleEl.textContent = "Edit Monthly Budget";
    submitBtn.textContent = "Update Budget";
    idInput.value = budgetToEdit.id;
    populateBudgetCategorySelect(
      categorySelect,
      state.categories,
      budgetToEdit.category
    );
    amountInput.value = String(budgetToEdit.amount);
    monthInput.value = budgetToEdit.month;
  } else {
    titleEl.textContent = "Set Monthly Budget";
    submitBtn.textContent = "Save Budget";
    idInput.value = "";
    populateBudgetCategorySelect(categorySelect, state.categories, presetCategory);
    monthInput.value = state.budgetMonth || getCurrentMonthISO();
  }

  modal.hidden = false;
  amountInput.focus();
}

function openCategoryModal(categoryToEdit = null) {
  const modal = document.getElementById("category-modal");
  const form = document.getElementById("category-form");
  const titleEl = document.getElementById("category-modal-title");
  const submitBtn = document.getElementById("category-submit-btn");

  clearFormErrors(form);
  form.reset();

  const idInput = document.getElementById("category-id");
  const nameInput = document.getElementById("category-name");
  const typeSelect = document.getElementById("category-type");

  if (categoryToEdit) {
    titleEl.textContent = "Edit Category";
    submitBtn.textContent = "Update Category";
    idInput.value = categoryToEdit.id;
    nameInput.value = categoryToEdit.name;
    typeSelect.value = categoryToEdit.type;
  } else {
    titleEl.textContent = "Add Category";
    submitBtn.textContent = "Save Category";
    idInput.value = "";
    typeSelect.value = "expense";
  }

  modal.hidden = false;
  nameInput.focus();
}

/* -------------------- Action Handlers -------------------- */

async function handleDeleteTransaction(id) {
  const target = getTransactionById(state.transactions, id);
  if (!target) {
    return;
  }

  const confirmed = await openConfirmDialog({
    title: "Delete Transaction",
    message: `Are you sure you want to delete "${target.title}"? This action cannot be undone.`,
    confirmLabel: "Delete"
  });

  if (!confirmed) {
    return;
  }

  const result = deleteTransaction(state.transactions, id);
  if (!result.ok) {
    showToast(result.error, "error");
    return;
  }

  state.transactions = result.transactions;
  renderApp();
  showToast("Transaction deleted.", "success");
}

function handleLoadSampleData() {
  const sampleTxns = createSampleTransactions();
  const sampleBudgets = createSampleBudgets();

  // Merge without duplicating existing sample IDs and preserve user records
  const existingTxnIds = new Set(state.transactions.map((t) => t.id));
  const freshSampleTxns = sampleTxns.filter((t) => !existingTxnIds.has(t.id));

  const existingBudgetKeys = new Set(
    state.budgets.map((b) => `${b.category}__${b.month}`)
  );
  const freshSampleBudgets = sampleBudgets.filter(
    (b) => !existingBudgetKeys.has(`${b.category}__${b.month}`)
  );

  if (freshSampleTxns.length === 0 && freshSampleBudgets.length === 0) {
    showToast("Sample dataset is already loaded.", "info");
    return;
  }

  const nextTransactions = [...freshSampleTxns, ...state.transactions];
  const nextBudgets = [...state.budgets, ...freshSampleBudgets];

  const txnSave = saveTransactions(nextTransactions);
  const budgetSave = saveBudgets(nextBudgets);

  if (!txnSave.ok || !budgetSave.ok) {
    showToast(txnSave.error || budgetSave.error, "error");
    return;
  }

  state.transactions = nextTransactions;
  state.budgets = nextBudgets;
  state.overviewPeriod = getCurrentMonthISO();
  state.budgetMonth = getCurrentMonthISO();
  state.reportPeriod = getCurrentMonthISO();

  renderApp();
  showToast(
    `Loaded ${freshSampleTxns.length} sample transactions and ${freshSampleBudgets.length} sample budgets.`,
    "success"
  );
}

async function handleRemoveSampleOnly() {
  const hasSample =
    state.transactions.some((t) => t.isSample) ||
    state.budgets.some((b) => b.isSample);

  if (!hasSample) {
    showToast("No sample records are currently present.", "info");
    return;
  }

  const confirmed = await openConfirmDialog({
    title: "Remove Sample Data",
    message:
      "Remove all entries tagged as Sample while keeping your own transactions and budgets?",
    confirmLabel: "Remove Sample"
  });

  if (!confirmed) {
    return;
  }

  const txnRes = clearSampleTransactions(state.transactions);
  const budgetRes = clearSampleBudgets(state.budgets);

  if (!txnRes.ok || !budgetRes.ok) {
    showToast(txnRes.error || budgetRes.error, "error");
    return;
  }

  state.transactions = txnRes.transactions;
  state.budgets = budgetRes.budgets;
  renderApp();
  showToast("Removed all sample data. Your own records remain untouched.", "success");
}

async function handleClearAllTransactions() {
  if (state.transactions.length === 0) {
    showToast("There are no transactions to clear.", "info");
    return;
  }

  const confirmed = await openConfirmDialog({
    title: "Clear All Transactions",
    message: `Delete all ${state.transactions.length} transactions permanently? Budgets and settings will be preserved.`,
    confirmLabel: "Clear All"
  });

  if (!confirmed) {
    return;
  }

  const res = clearAllTransactions();
  if (!res.ok) {
    showToast(res.error, "error");
    return;
  }

  state.transactions = res.transactions;
  renderApp();
  showToast("All transactions cleared.", "success");
}

function handleExportJSONBackup() {
  const backup = {
    app: "ExpenseFlow",
    version: 1,
    exportedAt: new Date().toISOString(),
    transactions: state.transactions,
    budgets: state.budgets,
    categories: state.categories,
    settings: state.settings
  };

  const jsonString = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonString], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `expenseflow-backup-${getTodayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast("JSON backup downloaded.", "success");
}

async function handleImportJSONFile(file) {
  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const validation = validateImportedBackup(parsed);

    if (!validation.valid) {
      showToast(validation.error, "error");
      return;
    }

    const confirmed = await openConfirmDialog({
      title: "Restore JSON Backup",
      message: `Replace current data with ${validation.data.transactions.length} transactions and ${validation.data.budgets.length} budgets from "${file.name}"?`,
      confirmLabel: "Restore Backup"
    });

    if (!confirmed) {
      return;
    }

    saveTransactions(validation.data.transactions);
    saveBudgets(validation.data.budgets);
    saveCategories(validation.data.categories);
    saveSettings(validation.data.settings);

    state.transactions = validation.data.transactions;
    state.budgets = validation.data.budgets;
    state.categories = validation.data.categories;
    state.settings = validation.data.settings;

    renderApp();
    showToast("Backup restored successfully.", "success");
  } catch {
    showToast("Invalid JSON file. Could not parse backup.", "error");
  }
}

/* -------------------- Event Wiring -------------------- */

function bindEvents() {
  // Sidebar navigation
  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateTo(btn.dataset.view);
    });
  });

  document.querySelector(".brand").addEventListener("click", (event) => {
    event.preventDefault();
    navigateTo("overview");
  });

  // Mobile sidebar drawer
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    setMobileSidebarOpen(true);
  });
  document.getElementById("sidebar-close-btn").addEventListener("click", () => {
    setMobileSidebarOpen(false);
  });
  document.getElementById("sidebar-backdrop").addEventListener("click", () => {
    setMobileSidebarOpen(false);
  });

  // Global Header Search syncs with Transactions filter
  const globalSearch = document.getElementById("global-search-input");
  const txnSearch = document.getElementById("txn-search-input");

  globalSearch.addEventListener("input", (event) => {
    const val = event.target.value;
    state.filters.search = val;
    txnSearch.value = val;
    if (val.trim() && state.activeView !== "transactions") {
      navigateTo("transactions");
    } else {
      renderApp();
    }
  });

  // Primary Add Transaction CTA & Overview links
  document.getElementById("open-add-txn-btn").addEventListener("click", () => {
    openTransactionModal(null);
  });

  document.getElementById("view-all-txns-btn").addEventListener("click", () => {
    navigateTo("transactions");
  });

  document
    .getElementById("overview-month-select")
    .addEventListener("change", (event) => {
      state.overviewPeriod = event.target.value;
      renderApp();
    });

  document
    .getElementById("overview-load-sample-btn")
    .addEventListener("click", handleLoadSampleData);

  // Transaction Filter & Sort Controls
  const syncDateControlVisibility = () => {
    const period = state.filters.period;
    const container = document.getElementById("txn-custom-date-controls");
    const customMonthWrap = document.getElementById("custom-month-wrap");
    const dateRangeWrap = document.getElementById("date-range-wrap");

    const showCustomMonth = period === "custom_month";
    const showDateRange = period === "date_range";

    container.classList.toggle("hidden", !showCustomMonth && !showDateRange);
    customMonthWrap.classList.toggle("hidden", !showCustomMonth);
    dateRangeWrap.classList.toggle("hidden", !showDateRange);
  };

  txnSearch.addEventListener("input", (event) => {
    state.filters.search = event.target.value;
    globalSearch.value = event.target.value;
    renderApp();
  });

  document
    .getElementById("txn-type-filter")
    .addEventListener("change", (event) => {
      state.filters.type = event.target.value;
      renderApp();
    });

  document
    .getElementById("txn-category-filter")
    .addEventListener("change", (event) => {
      state.filters.category = event.target.value;
      renderApp();
    });

  document
    .getElementById("txn-period-filter")
    .addEventListener("change", (event) => {
      state.filters.period = event.target.value;
      syncDateControlVisibility();
      renderApp();
    });

  document
    .getElementById("txn-custom-month")
    .addEventListener("change", (event) => {
      state.filters.customMonth = event.target.value;
      renderApp();
    });

  document
    .getElementById("txn-date-from")
    .addEventListener("change", (event) => {
      state.filters.dateFrom = event.target.value;
      renderApp();
    });

  document
    .getElementById("txn-date-to")
    .addEventListener("change", (event) => {
      state.filters.dateTo = event.target.value;
      renderApp();
    });

  document
    .getElementById("txn-sort-select")
    .addEventListener("change", (event) => {
      state.filters.sortBy = event.target.value;
      renderApp();
    });

  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    state.filters = {
      search: "",
      type: "all",
      category: "all",
      period: "all",
      customMonth: getCurrentMonthISO(),
      dateFrom: "",
      dateTo: "",
      sortBy: "newest"
    };

    txnSearch.value = "";
    globalSearch.value = "";
    document.getElementById("txn-type-filter").value = "all";
    document.getElementById("txn-category-filter").value = "all";
    document.getElementById("txn-period-filter").value = "all";
    document.getElementById("txn-custom-month").value = state.filters.customMonth;
    document.getElementById("txn-date-from").value = "";
    document.getElementById("txn-date-to").value = "";
    document.getElementById("txn-sort-select").value = "newest";
    syncDateControlVisibility();
    renderApp();
  });

  document.getElementById("export-csv-btn").addEventListener("click", () => {
    const filtered = getFilteredSortedTransactions(state.transactions, state.filters);
    const res = exportTransactionsCSV(filtered);
    if (!res.ok) {
      showToast(res.error, "warning");
    } else {
      showToast(`Exported ${res.count} transactions to CSV.`, "success");
    }
  });

  document
    .getElementById("clear-all-txns-btn")
    .addEventListener("click", handleClearAllTransactions);

  // Event Delegation for Transaction Edit & Delete buttons (Dashboard & Transactions View)
  const handleTransactionDelegation = (event) => {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) {
      return;
    }

    const { action, id } = actionBtn.dataset;
    if (action === "edit-txn") {
      const txn = getTransactionById(state.transactions, id);
      if (txn) {
        openTransactionModal(txn);
      }
    } else if (action === "delete-txn") {
      handleDeleteTransaction(id);
    }
  };

  document
    .getElementById("recent-transactions-container")
    .addEventListener("click", handleTransactionDelegation);
  document
    .getElementById("transactions-list-container")
    .addEventListener("click", handleTransactionDelegation);

  // Transaction Modal Form Events
  const txnForm = document.getElementById("transaction-form");
  txnForm.querySelectorAll('input[name="txn-type"]').forEach((radio) => {
    radio.addEventListener("change", (event) => {
      populateTransactionCategorySelect(
        document.getElementById("txn-category"),
        state.categories,
        event.target.value
      );
    });
  });

  txnForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(txnForm);

    const editingId = document.getElementById("txn-id").value;
    const typeRadio = txnForm.querySelector('input[name="txn-type"]:checked');
    const payload = {
      type: typeRadio ? typeRadio.value : "expense",
      title: document.getElementById("txn-title").value,
      amount: document.getElementById("txn-amount").value,
      date: document.getElementById("txn-date").value,
      category: document.getElementById("txn-category").value,
      description: document.getElementById("txn-description").value
    };

    const result = editingId
      ? updateTransaction(state.transactions, editingId, payload)
      : addTransaction(state.transactions, payload);

    if (!result.ok) {
      if (result.errors) {
        if (result.errors.title) {
          document.getElementById("err-txn-title").textContent = result.errors.title;
          document.getElementById("txn-title").classList.add("is-invalid");
        }
        if (result.errors.amount) {
          document.getElementById("err-txn-amount").textContent = result.errors.amount;
          document.getElementById("txn-amount").classList.add("is-invalid");
        }
        if (result.errors.date) {
          document.getElementById("err-txn-date").textContent = result.errors.date;
          document.getElementById("txn-date").classList.add("is-invalid");
        }
        if (result.errors.category) {
          document.getElementById("err-txn-category").textContent =
            result.errors.category;
          document.getElementById("txn-category").classList.add("is-invalid");
        }
      } else if (result.error) {
        showToast(result.error, "error");
      }
      return;
    }

    state.transactions = result.transactions;
    txnForm.reset();
    closeModal("transaction-modal");
    renderApp();
    showToast(
      editingId ? "Transaction updated successfully." : "Transaction added successfully.",
      "success"
    );
  });

  // Categories View & Modal Events
  document
    .getElementById("open-add-category-btn")
    .addEventListener("click", () => {
      openCategoryModal(null);
    });

  document
    .getElementById("view-categories")
    .addEventListener("click", async (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn) {
        return;
      }
      const { action, id } = btn.dataset;

      if (action === "edit-category") {
        const cat = getCategoryById(state.categories, id);
        if (cat) {
          openCategoryModal(cat);
        }
      } else if (action === "delete-category") {
        const cat = getCategoryById(state.categories, id);
        if (!cat) {
          return;
        }
        const confirmed = await openConfirmDialog({
          title: "Delete Category",
          message: `Delete custom category "${cat.name}"?`,
          confirmLabel: "Delete"
        });
        if (!confirmed) {
          return;
        }
        const res = deleteCategory(state.categories, state.transactions, id);
        if (!res.ok) {
          showToast(res.error, "error");
          return;
        }
        state.categories = res.categories;
        renderApp();
        showToast(`Category "${cat.name}" deleted.`, "success");
      }
    });

  const catForm = document.getElementById("category-form");
  catForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(catForm);

    const editingId = document.getElementById("category-id").value;
    const payload = {
      name: document.getElementById("category-name").value,
      type: document.getElementById("category-type").value
    };

    const res = editingId
      ? updateCategory(state.categories, editingId, payload)
      : addCategory(state.categories, payload);

    if (!res.ok) {
      document.getElementById("err-category-name").textContent = res.error;
      document.getElementById("category-name").classList.add("is-invalid");
      return;
    }

    state.categories = res.categories;

    // Keep linked transactions and budgets aligned when a category is renamed
    if (editingId && res.oldName && res.oldName !== res.newName) {
      state.transactions = state.transactions.map((txn) =>
        txn.category === res.oldName ? { ...txn, category: res.newName } : txn
      );
      state.budgets = state.budgets.map((b) =>
        b.category === res.oldName ? { ...b, category: res.newName } : b
      );
      saveTransactions(state.transactions);
      saveBudgets(state.budgets);
    }

    catForm.reset();
    closeModal("category-modal");
    renderApp();
    showToast(
      editingId ? "Category updated." : "Category added.",
      "success"
    );
  });

  // Budgets View & Modal Events
  document
    .getElementById("budget-month-input")
    .addEventListener("change", (event) => {
      state.budgetMonth = event.target.value || getCurrentMonthISO();
      renderApp();
    });

  document
    .getElementById("open-add-budget-btn")
    .addEventListener("click", () => {
      openBudgetModal(null, "Overall");
    });

  document
    .getElementById("view-budgets")
    .addEventListener("click", async (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn) {
        return;
      }
      const { action, id } = btn.dataset;

      if (action === "quick-overall-budget") {
        openBudgetModal(null, "Overall");
      } else if (action === "edit-budget") {
        const budget = getBudgetById(state.budgets, id);
        if (budget) {
          openBudgetModal(budget);
        }
      } else if (action === "delete-budget") {
        const budget = getBudgetById(state.budgets, id);
        if (!budget) {
          return;
        }
        const confirmed = await openConfirmDialog({
          title: "Delete Budget",
          message: `Remove the ${budget.category} budget for ${budget.month}?`,
          confirmLabel: "Delete"
        });
        if (!confirmed) {
          return;
        }
        const res = deleteBudget(state.budgets, id);
        if (!res.ok) {
          showToast(res.error, "error");
          return;
        }
        state.budgets = res.budgets;
        renderApp();
        showToast("Budget deleted.", "success");
      }
    });

  const budgetForm = document.getElementById("budget-form");
  budgetForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(budgetForm);

    const editingId = document.getElementById("budget-id").value;
    const payload = {
      category: document.getElementById("budget-category").value,
      amount: document.getElementById("budget-amount").value,
      month: document.getElementById("budget-month").value
    };

    const res = editingId
      ? updateBudget(state.budgets, editingId, payload)
      : addBudget(state.budgets, payload);

    if (!res.ok) {
      if (res.errors) {
        if (res.errors.category) {
          document.getElementById("err-budget-category").textContent =
            res.errors.category;
          document.getElementById("budget-category").classList.add("is-invalid");
        }
        if (res.errors.amount) {
          document.getElementById("err-budget-amount").textContent =
            res.errors.amount;
          document.getElementById("budget-amount").classList.add("is-invalid");
        }
        if (res.errors.month) {
          document.getElementById("err-budget-month").textContent =
            res.errors.month;
          document.getElementById("budget-month").classList.add("is-invalid");
        }
      } else if (res.error) {
        showToast(res.error, "error");
      }
      return;
    }

    state.budgets = res.budgets;
    state.budgetMonth = payload.month;
    budgetForm.reset();
    closeModal("budget-modal");
    renderApp();
    showToast(
      editingId ? "Budget updated." : "Budget saved.",
      "success"
    );
  });

  // Reports View Events
  document
    .getElementById("report-month-select")
    .addEventListener("change", (event) => {
      state.reportPeriod = event.target.value;
      renderApp();
    });

  document
    .getElementById("report-export-csv-btn")
    .addEventListener("click", () => {
      const scoped =
        state.reportPeriod === "all"
          ? state.transactions
          : state.transactions.filter(
              (t) =>
                typeof t.date === "string" &&
                t.date.startsWith(state.reportPeriod)
            );
      const res = exportTransactionsCSV(
        scoped,
        `expenseflow-report-${state.reportPeriod}`
      );
      if (!res.ok) {
        showToast(res.error, "warning");
      } else {
        showToast(`Exported ${res.count} report records to CSV.`, "success");
      }
    });

  // Settings View Events
  document.getElementById("theme-toggle-btn").addEventListener("click", () => {
    const nextTheme = state.settings.theme === "dark" ? "light" : "dark";
    state.settings = { ...state.settings, theme: nextTheme };
    const res = saveSettings(state.settings);
    if (!res.ok) {
      showToast(res.error, "error");
      return;
    }
    applyTheme(nextTheme);
    showToast(`Switched to ${nextTheme} theme.`, "success");
  });

  document
    .getElementById("settings-form")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      const userName =
        document.getElementById("setting-user-name").value.trim() ||
        "Personal Workspace";
      const currency = document.getElementById("setting-currency").value;
      const dateFormat = document.getElementById("setting-date-format").value;

      state.settings = {
        ...state.settings,
        userName,
        currency,
        dateFormat
      };

      const res = saveSettings(state.settings);
      if (!res.ok) {
        showToast(res.error, "error");
        return;
      }

      renderApp();
      showToast("Preferences saved.", "success");
    });

  document
    .getElementById("settings-load-sample-btn")
    .addEventListener("click", handleLoadSampleData);

  document
    .getElementById("settings-clear-sample-btn")
    .addEventListener("click", handleRemoveSampleOnly);

  document
    .getElementById("settings-export-csv-btn")
    .addEventListener("click", () => {
      const res = exportTransactionsCSV(state.transactions);
      if (!res.ok) {
        showToast(res.error, "warning");
      } else {
        showToast(`Exported ${res.count} transactions to CSV.`, "success");
      }
    });

  document
    .getElementById("export-json-btn")
    .addEventListener("click", handleExportJSONBackup);

  const importInput = document.getElementById("import-json-input");
  document.getElementById("import-json-btn").addEventListener("click", () => {
    importInput.value = "";
    importInput.click();
  });
  importInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    handleImportJSONFile(file);
  });

  document
    .getElementById("clear-all-data-btn")
    .addEventListener("click", async () => {
      const confirmed = await openConfirmDialog({
        title: "Reset Everything",
        message:
          "This will permanently erase all transactions, budgets, custom categories, and preferences from Local Storage. Continue?",
        confirmLabel: "Reset All Data"
      });
      if (!confirmed) {
        return;
      }

      clearAllStorage();
      state.transactions = loadTransactions();
      state.budgets = loadBudgets();
      state.categories = loadCategories();
      state.settings = loadSettings();
      renderApp();
      showToast("All application data has been reset.", "success");
    });

  // Modal Close Controls & Escape Key
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeModal(btn.dataset.closeModal);
    });
  });

  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    if (overlay.id === "confirm-modal") {
      return;
    }
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) {
        overlay.hidden = true;
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal("transaction-modal");
      closeModal("budget-modal");
      closeModal("category-modal");
      setMobileSidebarOpen(false);
    }
  });
}

/* -------------------- Bootstrap -------------------- */

function initApp() {
  const corruptedKeys = detectCorruptedStorageKeys();

  state.transactions = loadTransactions();
  state.budgets = loadBudgets();
  state.categories = loadCategories();
  state.settings = loadSettings();

  document.getElementById("txn-custom-month").value = state.filters.customMonth;

  bindEvents();
  renderApp();

  if (corruptedKeys.length > 0) {
    showToast(
      `Recovered safely from corrupted storage data (${corruptedKeys.join(", ")}).`,
      "warning"
    );
  }
}

document.addEventListener("DOMContentLoaded", initApp);
