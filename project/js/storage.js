/**
 * storage.js
 * Persistence layer using Browser Local Storage.
 * Uses four dedicated keys so transactions, budgets, categories, and settings
 * remain cleanly decoupled and easy to inspect in DevTools.
 */

import { getCurrentMonthISO, getPreviousMonthISO } from "./utils.js";

export const STORAGE_KEYS = {
  TRANSACTIONS: "expenseflow_transactions",
  BUDGETS: "expenseflow_budgets",
  CATEGORIES: "expenseflow_categories",
  SETTINGS: "expenseflow_settings"
};

export const DEFAULT_CATEGORIES = [
  // Income categories
  { id: "cat_inc_salary", name: "Salary", type: "income", isDefault: true },
  { id: "cat_inc_freelancing", name: "Freelancing", type: "income", isDefault: true },
  { id: "cat_inc_business", name: "Business", type: "income", isDefault: true },
  { id: "cat_inc_investment", name: "Investment Returns", type: "income", isDefault: true },
  { id: "cat_inc_gift", name: "Gift", type: "income", isDefault: true },
  { id: "cat_inc_other", name: "Other Income", type: "income", isDefault: true },

  // Expense categories
  { id: "cat_exp_food", name: "Food", type: "expense", isDefault: true },
  { id: "cat_exp_transport", name: "Transportation", type: "expense", isDefault: true },
  { id: "cat_exp_shopping", name: "Shopping", type: "expense", isDefault: true },
  { id: "cat_exp_bills", name: "Bills", type: "expense", isDefault: true },
  { id: "cat_exp_education", name: "Education", type: "expense", isDefault: true },
  { id: "cat_exp_healthcare", name: "Healthcare", type: "expense", isDefault: true },
  { id: "cat_exp_entertainment", name: "Entertainment", type: "expense", isDefault: true },
  { id: "cat_exp_rent", name: "Rent", type: "expense", isDefault: true },
  { id: "cat_exp_travel", name: "Travel", type: "expense", isDefault: true },
  { id: "cat_exp_personal", name: "Personal Care", type: "expense", isDefault: true },
  { id: "cat_exp_other", name: "Other Expense", type: "expense", isDefault: true }
];

export const DEFAULT_SETTINGS = {
  theme: "light",
  currency: "INR",
  dateFormat: "DD MMM YYYY",
  userName: "Personal Workspace"
};

/**
 * Safely writes JSON data to Local Storage and catches quota or access errors.
 * @param {string} key
 * @param {unknown} value
 * @returns {{ ok: boolean, error?: string }}
 */
function writeStorage(key, value) {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return { ok: true };
  } catch (error) {
    const isQuotaError =
      error &&
      (error.name === "QuotaExceededError" ||
        error.name === "NS_ERROR_DOM_QUOTA_REACHED");
    return {
      ok: false,
      error: isQuotaError
        ? "Browser Local Storage quota exceeded. Export and clear older data."
        : "Unable to save data to Browser Local Storage."
    };
  }
}

/**
 * Safely reads and parses JSON from Local Storage without throwing on corrupted data.
 * @param {string} key
 * @returns {{ found: boolean, data: unknown, corrupted: boolean }}
 */
function readStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === "") {
      return { found: false, data: null, corrupted: false };
    }
    return { found: true, data: JSON.parse(raw), corrupted: false };
  } catch {
    return { found: true, data: null, corrupted: true };
  }
}

/* -------------------- Required Public Storage Functions -------------------- */

export function saveTransactions(transactions) {
  return writeStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
}

export function loadTransactions() {
  const result = readStorage(STORAGE_KEYS.TRANSACTIONS);
  if (!result.found || result.corrupted || !Array.isArray(result.data)) {
    return [];
  }
  return result.data;
}

export function saveBudgets(budgets) {
  return writeStorage(STORAGE_KEYS.BUDGETS, budgets);
}

export function loadBudgets() {
  const result = readStorage(STORAGE_KEYS.BUDGETS);
  if (!result.found || result.corrupted || !Array.isArray(result.data)) {
    return [];
  }
  return result.data;
}

export function saveCategories(categories) {
  return writeStorage(STORAGE_KEYS.CATEGORIES, categories);
}

/**
 * Loads categories from Local Storage.
 * Initializes default categories ONLY when the key is missing or invalid,
 * never overwriting user-customized categories.
 */
export function loadCategories() {
  const result = readStorage(STORAGE_KEYS.CATEGORIES);
  if (!result.found || result.corrupted || !Array.isArray(result.data) || result.data.length === 0) {
    const defaultsCopy = DEFAULT_CATEGORIES.map((cat) => ({ ...cat }));
    if (!result.found) {
      saveCategories(defaultsCopy);
    }
    return defaultsCopy;
  }
  return result.data;
}

export function saveSettings(settings) {
  return writeStorage(STORAGE_KEYS.SETTINGS, settings);
}

export function loadSettings() {
  const result = readStorage(STORAGE_KEYS.SETTINGS);
  if (!result.found || result.corrupted || typeof result.data !== "object" || result.data === null) {
    const defaultsCopy = { ...DEFAULT_SETTINGS };
    if (!result.found) {
      saveSettings(defaultsCopy);
    }
    return defaultsCopy;
  }
  return {
    ...DEFAULT_SETTINGS,
    ...result.data
  };
}

/**
 * Checks whether any storage key contained unreadable/corrupted JSON at startup.
 * @returns {string[]} List of corrupted key names
 */
export function detectCorruptedStorageKeys() {
  const corruptedKeys = [];
  Object.values(STORAGE_KEYS).forEach((key) => {
    const res = readStorage(key);
    if (res.corrupted) {
      corruptedKeys.push(key);
    }
  });
  return corruptedKeys;
}

/**
 * Clears all ExpenseFlow keys from Local Storage.
 */
export function clearAllStorage() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
}

/**
 * Builds realistic sample transactions anchored to the current month and previous two months
 * so charts, filters, and budgets immediately display meaningful trends.
 * Every sample record carries `isSample: true` to distinguish it from user-entered records.
 */
export function createSampleTransactions() {
  const m0 = getCurrentMonthISO();
  const m1 = getPreviousMonthISO(m0);
  const m2 = getPreviousMonthISO(m1);

  return [
    {
      id: "sample_txn_001",
      title: "Monthly Salary",
      amount: 65000,
      type: "income",
      category: "Salary",
      date: `${m0}-01`,
      description: "Primary monthly salary credit",
      createdAt: `${m0}-01T09:30:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_002",
      title: "UI Design Freelance Project",
      amount: 14500,
      type: "income",
      category: "Freelancing",
      date: `${m0}-07`,
      description: "Landing page redesign milestone",
      createdAt: `${m0}-07T14:15:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_003",
      title: "Apartment Rent",
      amount: 16500,
      type: "expense",
      category: "Rent",
      date: `${m0}-02`,
      description: "Monthly house rent transfer",
      createdAt: `${m0}-02T08:00:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_004",
      title: "Weekly Groceries & Fresh Produce",
      amount: 3450,
      type: "expense",
      category: "Food",
      date: `${m0}-04`,
      description: "Supermarket groceries and fruits",
      createdAt: `${m0}-04T18:20:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_005",
      title: "Electricity & Broadband Bills",
      amount: 2680,
      type: "expense",
      category: "Bills",
      date: `${m0}-05`,
      description: "Monthly utility and fiber internet bill",
      createdAt: `${m0}-05T11:10:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_006",
      title: "Metro Card & Fuel Refill",
      amount: 1850,
      type: "expense",
      category: "Transportation",
      date: `${m0}-08`,
      description: "Daily commute pass and petrol",
      createdAt: `${m0}-08T09:45:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_007",
      title: "JavaScript Architecture Course",
      amount: 2499,
      type: "expense",
      category: "Education",
      date: `${m0}-09`,
      description: "Online frontend engineering workshop",
      createdAt: `${m0}-09T16:00:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_008",
      title: "Winter Jacket & Sneakers",
      amount: 4200,
      type: "expense",
      category: "Shopping",
      date: `${m0}-10`,
      description: "Seasonal wardrobe purchase",
      createdAt: `${m0}-10T17:30:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_009",
      title: "Dental Checkup & Pharmacy",
      amount: 1400,
      type: "expense",
      category: "Healthcare",
      date: `${m0}-12`,
      description: "Routine checkup and vitamins",
      createdAt: `${m0}-12T12:05:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_010",
      title: "Weekend Cinema & Dinner",
      amount: 1650,
      type: "expense",
      category: "Entertainment",
      date: `${m0}-14`,
      description: "Movie tickets and snacks",
      createdAt: `${m0}-14T20:15:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_011",
      title: "Previous Month Salary",
      amount: 65000,
      type: "income",
      category: "Salary",
      date: `${m1}-01`,
      description: "Monthly salary credit",
      createdAt: `${m1}-01T09:30:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_012",
      title: "Previous Month Rent & Utilities",
      amount: 19200,
      type: "expense",
      category: "Rent",
      date: `${m1}-03`,
      description: "Rent and maintenance charges",
      createdAt: `${m1}-03T10:00:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_013",
      title: "Cafe & Team Lunch",
      amount: 4100,
      type: "expense",
      category: "Food",
      date: `${m1}-15`,
      description: "Dining and coffee expenses",
      createdAt: `${m1}-15T13:45:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_014",
      title: "Earlier Salary & Dividend",
      amount: 62000,
      type: "income",
      category: "Salary",
      date: `${m2}-01`,
      description: "Monthly salary credit",
      createdAt: `${m2}-01T09:30:00.000Z`,
      updatedAt: null,
      isSample: true
    },
    {
      id: "sample_txn_015",
      title: "Monthly Living Expenses",
      amount: 28400,
      type: "expense",
      category: "Bills",
      date: `${m2}-11`,
      description: "Rent, groceries, and utilities",
      createdAt: `${m2}-11T15:00:00.000Z`,
      updatedAt: null,
      isSample: true
    }
  ];
}

/**
 * Builds sample monthly budgets for the current month.
 */
export function createSampleBudgets() {
  const currentMonth = getCurrentMonthISO();
  return [
    {
      id: "sample_budget_overall",
      category: "Overall",
      amount: 40000,
      month: currentMonth,
      isSample: true
    },
    {
      id: "sample_budget_food",
      category: "Food",
      amount: 4000,
      month: currentMonth,
      isSample: true
    },
    {
      id: "sample_budget_shopping",
      category: "Shopping",
      amount: 4000,
      month: currentMonth,
      isSample: true
    },
    {
      id: "sample_budget_bills",
      category: "Bills",
      amount: 3500,
      month: currentMonth,
      isSample: true
    }
  ];
}

/**
 * Validates the structure of an imported JSON backup object before replacing Local Storage.
 * @param {unknown} payload
 * @returns {{ valid: boolean, error?: string, data?: object }}
 */
export function validateImportedBackup(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { valid: false, error: "Backup file must contain a JSON object." };
  }

  if (!Array.isArray(payload.transactions)) {
    return { valid: false, error: "Backup is missing a valid 'transactions' array." };
  }

  for (let i = 0; i < payload.transactions.length; i += 1) {
    const txn = payload.transactions[i];
    if (
      !txn ||
      typeof txn !== "object" ||
      typeof txn.id !== "string" ||
      typeof txn.title !== "string" ||
      typeof txn.amount !== "number" ||
      !Number.isFinite(txn.amount) ||
      txn.amount <= 0 ||
      (txn.type !== "income" && txn.type !== "expense") ||
      typeof txn.category !== "string" ||
      typeof txn.date !== "string"
    ) {
      return {
        valid: false,
        error: `Invalid transaction format at index ${i}.`
      };
    }
  }

  if (payload.budgets !== undefined && !Array.isArray(payload.budgets)) {
    return { valid: false, error: "'budgets' in backup must be an array." };
  }

  if (payload.categories !== undefined && !Array.isArray(payload.categories)) {
    return { valid: false, error: "'categories' in backup must be an array." };
  }

  if (payload.settings !== undefined && (typeof payload.settings !== "object" || payload.settings === null)) {
    return { valid: false, error: "'settings' in backup must be an object." };
  }

  return {
    valid: true,
    data: {
      transactions: payload.transactions,
      budgets: Array.isArray(payload.budgets) ? payload.budgets : [],
      categories: Array.isArray(payload.categories) && payload.categories.length > 0
        ? payload.categories
        : DEFAULT_CATEGORIES.map((c) => ({ ...c })),
      settings: payload.settings
        ? { ...DEFAULT_SETTINGS, ...payload.settings }
        : { ...DEFAULT_SETTINGS }
    }
  };
}
