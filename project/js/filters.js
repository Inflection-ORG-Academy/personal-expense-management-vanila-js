/**
 * filters.js
 * Pure search, filter, and sorting pipeline for ExpenseFlow transactions.
 * All functions create derived arrays and NEVER mutate the original transaction array.
 */

import { getCurrentMonthISO, getPreviousMonthISO } from "./utils.js";

/**
 * Performs case-insensitive substring search across transaction title, category, and description.
 * Uses filter() and includes().
 * @param {Array<object>} transactions
 * @param {string} searchQuery
 * @returns {Array<object>}
 */
export function searchTransactions(transactions, searchQuery) {
  const query = typeof searchQuery === "string" ? searchQuery.trim().toLowerCase() : "";
  if (!query) {
    return transactions;
  }

  return transactions.filter((txn) => {
    const title = (txn.title || "").toLowerCase();
    const category = (txn.category || "").toLowerCase();
    const description = (txn.description || "").toLowerCase();

    return (
      title.includes(query) ||
      category.includes(query) ||
      description.includes(query)
    );
  });
}

/**
 * Filters transactions by type, category, and selected date period.
 * @param {Array<object>} transactions
 * @param {object} criteria
 * @returns {Array<object>}
 */
export function filterTransactions(transactions, criteria = {}) {
  const {
    type = "all",
    category = "all",
    period = "all",
    customMonth = "",
    dateFrom = "",
    dateTo = ""
  } = criteria;

  const currentMonth = getCurrentMonthISO();
  const previousMonth = getPreviousMonthISO(currentMonth);

  return transactions.filter((txn) => {
    if (type !== "all" && txn.type !== type) {
      return false;
    }

    if (category !== "all" && txn.category !== category) {
      return false;
    }

    const txnDate = typeof txn.date === "string" ? txn.date : "";
    const txnMonth = txnDate.slice(0, 7);

    if (period === "current_month" && txnMonth !== currentMonth) {
      return false;
    }
    if (period === "previous_month" && txnMonth !== previousMonth) {
      return false;
    }
    if (period === "custom_month" && customMonth && txnMonth !== customMonth) {
      return false;
    }
    if (period === "date_range") {
      if (dateFrom && txnDate < dateFrom) {
        return false;
      }
      if (dateTo && txnDate > dateTo) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Returns a new sorted array of transactions according to the requested sort order.
 * Clones first with spread syntax so the caller's array is never mutated in place.
 * @param {Array<object>} transactions
 * @param {string} [sortBy="newest"]
 * @returns {Array<object>}
 */
export function sortTransactions(transactions, sortBy = "newest") {
  const copy = [...transactions];

  switch (sortBy) {
    case "oldest":
      return copy.sort((a, b) => {
        const dateDiff = (a.date || "").localeCompare(b.date || "");
        if (dateDiff !== 0) {
          return dateDiff;
        }
        return (a.createdAt || "").localeCompare(b.createdAt || "");
      });

    case "highest":
      return copy.sort((a, b) => Number(b.amount) - Number(a.amount));

    case "lowest":
      return copy.sort((a, b) => Number(a.amount) - Number(b.amount));

    case "alpha":
      return copy.sort((a, b) =>
        (a.title || "").localeCompare(b.title || "", undefined, { sensitivity: "base" })
      );

    case "newest":
    default:
      return copy.sort((a, b) => {
        const dateDiff = (b.date || "").localeCompare(a.date || "");
        if (dateDiff !== 0) {
          return dateDiff;
        }
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      });
  }
}

/**
 * Applies search, filter, and sort together in one non-destructive pipeline.
 * @param {Array<object>} transactions
 * @param {object} criteria
 * @returns {Array<object>}
 */
export function getFilteredSortedTransactions(transactions, criteria = {}) {
  const searched = searchTransactions(transactions, criteria.search || "");
  const filtered = filterTransactions(searched, criteria);
  return sortTransactions(filtered, criteria.sortBy || "newest");
}
