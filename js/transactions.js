/**
 * transactions.js
 * Full CRUD operations and CSV export for ExpenseFlow transactions.
 * Demonstrates find(), findIndex(), some(), map(), filter(), and Local Storage sync.
 */

import { saveTransactions } from "./storage.js";
import {
  downloadTextFile,
  escapeCSVField,
  generateId,
  getTodayISO,
  isValidDateString
} from "./utils.js";

/**
 * Validates and normalizes user-submitted transaction form fields.
 * @param {object} rawInput
 * @returns {{ valid: boolean, errors: Record<string, string>, cleaned?: object }}
 */
export function validateTransactionInput(rawInput) {
  const errors = {};
  const title = typeof rawInput.title === "string" ? rawInput.title.trim() : "";
  const description =
    typeof rawInput.description === "string" ? rawInput.description.trim() : "";
  const type = rawInput.type === "income" ? "income" : rawInput.type === "expense" ? "expense" : "";
  const category = typeof rawInput.category === "string" ? rawInput.category.trim() : "";
  const date = typeof rawInput.date === "string" ? rawInput.date.trim() : "";
  const parsedAmount = Number(rawInput.amount);

  if (!title) {
    errors.title = "Transaction title is required.";
  }

  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = "Amount must be a number greater than 0.";
  }

  if (!type) {
    errors.type = "Please select Income or Expense.";
  }

  if (!category) {
    errors.category = "Please choose a category.";
  }

  if (!date || !isValidDateString(date)) {
    errors.date = "Please enter a valid calendar date.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    cleaned: {
      title,
      amount: Math.round(parsedAmount * 100) / 100,
      type,
      category,
      date,
      description
    }
  };
}

/**
 * Finds a single transaction by ID using Array.prototype.find().
 * @param {Array<object>} transactions
 * @param {string} id
 * @returns {object|undefined}
 */
export function getTransactionById(transactions, id) {
  return transactions.find((txn) => txn.id === id);
}

/**
 * Creates a new transaction record and persists it to Local Storage.
 * Guards against duplicate IDs using Array.prototype.some().
 * @param {Array<object>} transactions
 * @param {object} rawInput
 * @returns {{ ok: boolean, transactions: Array<object>, transaction?: object, errors?: object, error?: string }}
 */
export function addTransaction(transactions, rawInput) {
  const validation = validateTransactionInput(rawInput);
  if (!validation.valid) {
    return { ok: false, transactions, errors: validation.errors };
  }

  let newId = generateId("txn_");
  while (transactions.some((txn) => txn.id === newId)) {
    newId = generateId("txn_");
  }

  const newTransaction = {
    id: newId,
    ...validation.cleaned,
    createdAt: new Date().toISOString(),
    updatedAt: null
  };

  const updatedList = [newTransaction, ...transactions];
  const saveResult = saveTransactions(updatedList);
  if (!saveResult.ok) {
    return { ok: false, transactions, error: saveResult.error };
  }

  return {
    ok: true,
    transactions: updatedList,
    transaction: newTransaction
  };
}

/**
 * Updates an existing transaction while preserving its original ID and createdAt timestamp.
 * Uses findIndex() to verify existence and map() to produce the updated array cleanly.
 * @param {Array<object>} transactions
 * @param {string} id
 * @param {object} rawInput
 */
export function updateTransaction(transactions, id, rawInput) {
  const targetIndex = transactions.findIndex((txn) => txn.id === id);
  if (targetIndex === -1) {
    return { ok: false, transactions, error: "Transaction could not be found." };
  }

  const validation = validateTransactionInput(rawInput);
  if (!validation.valid) {
    return { ok: false, transactions, errors: validation.errors };
  }

  const updatedAt = new Date().toISOString();
  const updatedList = transactions.map((txn) => {
    if (txn.id !== id) {
      return txn;
    }
    return {
      ...txn,
      ...validation.cleaned,
      id: txn.id,
      createdAt: txn.createdAt,
      updatedAt,
      // Editing a sample entry converts it into a user-maintained record
      isSample: false
    };
  });

  const saveResult = saveTransactions(updatedList);
  if (!saveResult.ok) {
    return { ok: false, transactions, error: saveResult.error };
  }

  return {
    ok: true,
    transactions: updatedList,
    transaction: updatedList[targetIndex]
  };
}

/**
 * Deletes a single transaction by ID using Array.prototype.filter().
 * @param {Array<object>} transactions
 * @param {string} id
 */
export function deleteTransaction(transactions, id) {
  const exists = transactions.some((txn) => txn.id === id);
  if (!exists) {
    return { ok: false, transactions, error: "Transaction already removed." };
  }

  const updatedList = transactions.filter((txn) => txn.id !== id);
  const saveResult = saveTransactions(updatedList);
  if (!saveResult.ok) {
    return { ok: false, transactions, error: saveResult.error };
  }

  return { ok: true, transactions: updatedList };
}

/**
 * Removes all transactions from Local Storage.
 */
export function clearAllTransactions() {
  const saveResult = saveTransactions([]);
  if (!saveResult.ok) {
    return { ok: false, transactions: [], error: saveResult.error };
  }
  return { ok: true, transactions: [] };
}

/**
 * Removes only transactions tagged with `isSample: true`, keeping user-entered records intact.
 * @param {Array<object>} transactions
 */
export function clearSampleTransactions(transactions) {
  const remaining = transactions.filter((txn) => !txn.isSample);
  const removedCount = transactions.length - remaining.length;
  const saveResult = saveTransactions(remaining);
  if (!saveResult.ok) {
    return { ok: false, transactions, removedCount: 0, error: saveResult.error };
  }
  return { ok: true, transactions: remaining, removedCount };
}

/**
 * Exports a list of transactions as a downloadable CSV file.
 * Handles empty lists cleanly without generating broken files.
 * @param {Array<object>} transactions
 * @param {string} [filenamePrefix="expenseflow-transactions"]
 * @returns {{ ok: boolean, count: number, error?: string }}
 */
export function exportTransactionsCSV(
  transactions,
  filenamePrefix = "expenseflow-transactions"
) {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return {
      ok: false,
      count: 0,
      error: "No transactions available to export."
    };
  }

  const headers = ["ID", "Title", "Amount", "Type", "Category", "Date", "Description"];
  const rows = transactions.map((txn) =>
    [
      escapeCSVField(txn.id),
      escapeCSVField(txn.title),
      escapeCSVField(txn.amount),
      escapeCSVField(txn.type),
      escapeCSVField(txn.category),
      escapeCSVField(txn.date),
      escapeCSVField(txn.description || "")
    ].join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\r\n");
  const filename = `${filenamePrefix}-${getTodayISO()}.csv`;
  downloadTextFile(csvContent, filename, "text/csv;charset=utf-8;");

  return { ok: true, count: transactions.length };
}
