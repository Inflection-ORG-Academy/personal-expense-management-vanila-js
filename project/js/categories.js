/**
 * categories.js
 * Manages Income and Expense categories stored under `expenseflow_categories`.
 * Computes per-category transaction counts and lifetime totals for the Categories view.
 */

import { saveCategories } from "./storage.js";
import { generateId } from "./utils.js";

/**
 * Finds a category by ID.
 * @param {Array<object>} categories
 * @param {string} id
 */
export function getCategoryById(categories, id) {
  return categories.find((cat) => cat.id === id);
}

/**
 * Returns categories filtered by type ("income" or "expense").
 * @param {Array<object>} categories
 * @param {"income"|"expense"} type
 */
export function getCategoriesByType(categories, type) {
  return categories.filter((cat) => cat.type === type);
}

/**
 * Validates and adds a new custom category.
 * Prevents duplicate names within the same type (case-insensitive).
 */
export function addCategory(categories, rawInput) {
  const name = typeof rawInput.name === "string" ? rawInput.name.trim() : "";
  const type = rawInput.type === "income" ? "income" : "expense";

  if (!name) {
    return { ok: false, categories, error: "Category name is required." };
  }

  const duplicate = categories.some(
    (cat) => cat.type === type && cat.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    return {
      ok: false,
      categories,
      error: `Category "${name}" already exists under ${type}.`
    };
  }

  const newCategory = {
    id: generateId("cat_"),
    name,
    type,
    isDefault: false
  };

  const updated = [...categories, newCategory];
  const saveResult = saveCategories(updated);
  if (!saveResult.ok) {
    return { ok: false, categories, error: saveResult.error };
  }

  return { ok: true, categories: updated, category: newCategory };
}

/**
 * Renames a custom category and reports oldName -> newName so existing transactions/budgets stay aligned.
 */
export function updateCategory(categories, id, rawInput) {
  const existing = getCategoryById(categories, id);
  if (!existing) {
    return { ok: false, categories, error: "Category not found." };
  }

  const name = typeof rawInput.name === "string" ? rawInput.name.trim() : "";
  const type = rawInput.type === "income" ? "income" : "expense";

  if (!name) {
    return { ok: false, categories, error: "Category name is required." };
  }

  const duplicate = categories.some(
    (cat) =>
      cat.id !== id &&
      cat.type === type &&
      cat.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    return {
      ok: false,
      categories,
      error: `Another ${type} category named "${name}" already exists.`
    };
  }

  const updated = categories.map((cat) => {
    if (cat.id !== id) {
      return cat;
    }
    return { ...cat, name, type };
  });

  const saveResult = saveCategories(updated);
  if (!saveResult.ok) {
    return { ok: false, categories, error: saveResult.error };
  }

  return {
    ok: true,
    categories: updated,
    oldName: existing.name,
    newName: name
  };
}

/**
 * Deletes a custom category when it is not a built-in default and has no linked transactions.
 */
export function deleteCategory(categories, transactions, id) {
  const target = getCategoryById(categories, id);
  if (!target) {
    return { ok: false, categories, error: "Category not found." };
  }

  if (target.isDefault) {
    return {
      ok: false,
      categories,
      error: "Built-in default categories cannot be deleted."
    };
  }

  const inUse = transactions.some(
    (txn) => txn.type === target.type && txn.category === target.name
  );
  if (inUse) {
    return {
      ok: false,
      categories,
      error: `Cannot delete "${target.name}" while transactions use it.`
    };
  }

  const updated = categories.filter((cat) => cat.id !== id);
  const saveResult = saveCategories(updated);
  if (!saveResult.ok) {
    return { ok: false, categories, error: saveResult.error };
  }

  return { ok: true, categories: updated };
}

/**
 * Computes transaction count and total volume for each category of a given type.
 * @param {Array<object>} categories
 * @param {Array<object>} transactions
 * @param {"income"|"expense"} type
 */
export function getCategoryUsageStats(categories, transactions, type) {
  return getCategoriesByType(categories, type).map((cat) => {
    const matching = transactions.filter(
      (txn) => txn.type === type && txn.category === cat.name
    );
    const total = matching.reduce((sum, txn) => sum + Number(txn.amount), 0);
    return {
      ...cat,
      count: matching.length,
      total
    };
  });
}
