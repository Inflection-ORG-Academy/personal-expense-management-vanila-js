/**
 * budgets.js
 * CRUD operations and validation for monthly overall and category-wise expense budgets.
 * Budgets are stored separately from transactions under `expenseflow_budgets`.
 */

import { saveBudgets } from "./storage.js";
import { generateId } from "./utils.js";

/**
 * Validates budget fields and prevents duplicate budgets for the same category & month.
 * @param {object} rawInput
 * @param {Array<object>} existingBudgets
 * @param {string} [editingId=""]
 */
export function validateBudgetInput(rawInput, existingBudgets, editingId = "") {
  const errors = {};
  const category = typeof rawInput.category === "string" ? rawInput.category.trim() : "";
  const month = typeof rawInput.month === "string" ? rawInput.month.trim() : "";
  const amount = Number(rawInput.amount);

  if (!category) {
    errors.category = "Please select a budget scope or category.";
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = "Budget limit must be greater than 0.";
  }

  if (!/^\d{4}-\d{2}$/.test(month)) {
    errors.month = "Please select a valid month.";
  }

  if (Object.keys(errors).length === 0) {
    const duplicateExists = existingBudgets.some(
      (b) => b.id !== editingId && b.category === category && b.month === month
    );
    if (duplicateExists) {
      errors.category = `A budget for "${category}" already exists for ${month}. Edit it instead.`;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    cleaned: {
      category,
      amount: Math.round(amount * 100) / 100,
      month
    }
  };
}

export function getBudgetById(budgets, id) {
  return budgets.find((b) => b.id === id);
}

/**
 * Returns the overall monthly budget (if set) and category budgets for a specific YYYY-MM month.
 * @param {Array<object>} budgets
 * @param {string} month
 */
export function getBudgetsForMonth(budgets, month) {
  const monthBudgets = budgets.filter((b) => b.month === month);
  const overallBudget = monthBudgets.find((b) => b.category === "Overall") || null;
  const categoryBudgets = monthBudgets
    .filter((b) => b.category !== "Overall")
    .sort((a, b) => a.category.localeCompare(b.category));

  return { overallBudget, categoryBudgets };
}

export function addBudget(budgets, rawInput) {
  const validation = validateBudgetInput(rawInput, budgets);
  if (!validation.valid) {
    return { ok: false, budgets, errors: validation.errors };
  }

  let newId = generateId("budget_");
  while (budgets.some((b) => b.id === newId)) {
    newId = generateId("budget_");
  }

  const newBudget = {
    id: newId,
    ...validation.cleaned
  };

  const updatedBudgets = [...budgets, newBudget];
  const saveResult = saveBudgets(updatedBudgets);
  if (!saveResult.ok) {
    return { ok: false, budgets, error: saveResult.error };
  }

  return { ok: true, budgets: updatedBudgets, budget: newBudget };
}

export function updateBudget(budgets, id, rawInput) {
  const idx = budgets.findIndex((b) => b.id === id);
  if (idx === -1) {
    return { ok: false, budgets, error: "Budget not found." };
  }

  const validation = validateBudgetInput(rawInput, budgets, id);
  if (!validation.valid) {
    return { ok: false, budgets, errors: validation.errors };
  }

  const updatedBudgets = budgets.map((b) => {
    if (b.id !== id) {
      return b;
    }
    return {
      ...b,
      ...validation.cleaned,
      isSample: false
    };
  });

  const saveResult = saveBudgets(updatedBudgets);
  if (!saveResult.ok) {
    return { ok: false, budgets, error: saveResult.error };
  }

  return { ok: true, budgets: updatedBudgets, budget: updatedBudgets[idx] };
}

export function deleteBudget(budgets, id) {
  const updatedBudgets = budgets.filter((b) => b.id !== id);
  const saveResult = saveBudgets(updatedBudgets);
  if (!saveResult.ok) {
    return { ok: false, budgets, error: saveResult.error };
  }
  return { ok: true, budgets: updatedBudgets };
}

export function clearSampleBudgets(budgets) {
  const remaining = budgets.filter((b) => !b.isSample);
  const saveResult = saveBudgets(remaining);
  if (!saveResult.ok) {
    return { ok: false, budgets, error: saveResult.error };
  }
  return { ok: true, budgets: remaining };
}
