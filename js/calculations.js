/**
 * calculations.js
 * Pure business logic for financial summaries, category breakdowns,
 * monthly trends, budget utilization, and analytics reports.
 * Uses Array.prototype.filter, reduce, map, sort, and some meaningfully.
 */

import { getCurrentMonthISO, getPreviousMonthISO } from "./utils.js";

/**
 * Sums all income transaction amounts.
 * @param {Array<object>} transactions
 * @returns {number}
 */
export function calculateTotalIncome(transactions) {
  return transactions
    .filter((txn) => txn.type === "income")
    .reduce((sum, txn) => sum + Number(txn.amount), 0);
}

/**
 * Sums all expense transaction amounts.
 * @param {Array<object>} transactions
 * @returns {number}
 */
export function calculateTotalExpenses(transactions) {
  return transactions
    .filter((txn) => txn.type === "expense")
    .reduce((sum, txn) => sum + Number(txn.amount), 0);
}

/**
 * Computes net balance (Total Income - Total Expenses).
 * @param {Array<object>} transactions
 * @returns {number}
 */
export function calculateBalance(transactions) {
  return calculateTotalIncome(transactions) - calculateTotalExpenses(transactions);
}

/**
 * Computes savings rate percentage when income is greater than zero.
 * Returns null when there is no income in the period.
 * @param {number} income
 * @param {number} expenses
 * @returns {number|null}
 */
export function calculateSavingsRate(income, expenses) {
  if (income <= 0) {
    return null;
  }
  return ((income - expenses) / income) * 100;
}

/**
 * Groups expense transactions by category and calculates totals, counts, and percentage share.
 * @param {Array<object>} transactions
 * @returns {Array<{ category: string, amount: number, count: number, percentage: number }>}
 */
export function calculateCategoryExpenses(transactions) {
  const expenses = transactions.filter((txn) => txn.type === "expense");
  const totalExpenses = calculateTotalExpenses(expenses);

  if (expenses.length === 0) {
    return [];
  }

  const grouped = expenses.reduce((acc, txn) => {
    const key = txn.category || "Other Expense";
    if (!acc[key]) {
      acc[key] = { category: key, amount: 0, count: 0 };
    }
    acc[key].amount += Number(txn.amount);
    acc[key].count += 1;
    return acc;
  }, {});

  return Object.values(grouped)
    .map((item) => ({
      ...item,
      percentage: totalExpenses > 0 ? (item.amount / totalExpenses) * 100 : 0
    }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Aggregates income and expenses per calendar month (YYYY-MM).
 * Always spans at least recent months present in transactions up to `monthsLimit`.
 * @param {Array<object>} transactions
 * @param {number} [monthsLimit=6]
 * @returns {Array<{ month: string, income: number, expenses: number, net: number }>}
 */
export function calculateMonthlyTotals(transactions, monthsLimit = 6) {
  const monthSet = new Set();
  const currentMonth = getCurrentMonthISO();

  // Seed recent consecutive months up to monthsLimit if data is sparse
  let cursor = currentMonth;
  const recentMonths = [];
  for (let i = 0; i < monthsLimit; i += 1) {
    recentMonths.push(cursor);
    monthSet.add(cursor);
    cursor = getPreviousMonthISO(cursor);
  }

  transactions.forEach((txn) => {
    if (typeof txn.date === "string" && txn.date.length >= 7) {
      monthSet.add(txn.date.slice(0, 7));
    }
  });

  const sortedMonths = Array.from(monthSet).sort().slice(-monthsLimit);

  return sortedMonths.map((month) => {
    const monthTxns = transactions.filter(
      (txn) => typeof txn.date === "string" && txn.date.startsWith(month)
    );
    const income = calculateTotalIncome(monthTxns);
    const expenses = calculateTotalExpenses(monthTxns);
    return {
      month,
      income,
      expenses,
      net: income - expenses
    };
  });
}

/**
 * Evaluates spending progress against a monthly budget object.
 * Uses expense transactions ONLY for the budget's target month.
 * @param {object} budget
 * @param {Array<object>} transactions
 * @returns {{
 *   spent: number,
 *   limit: number,
 *   remaining: number,
 *   percentage: number,
 *   status: "normal" | "warning" | "exceeded"
 * }}
 */
export function calculateBudgetUsage(budget, transactions) {
  const matchingExpenses = transactions.filter((txn) => {
    if (txn.type !== "expense") {
      return false;
    }
    const txnMonth = typeof txn.date === "string" ? txn.date.slice(0, 7) : "";
    if (txnMonth !== budget.month) {
      return false;
    }
    return budget.category === "Overall" || txn.category === budget.category;
  });

  const spent = matchingExpenses.reduce((sum, txn) => sum + Number(txn.amount), 0);
  const limit = Number(budget.amount) || 0;
  const remaining = limit - spent;
  const percentage = limit > 0 ? (spent / limit) * 100 : 0;

  let status = "normal";
  if (percentage >= 100) {
    status = "exceeded";
  } else if (percentage >= 80) {
    status = "warning";
  }

  return {
    spent,
    limit,
    remaining,
    percentage,
    status
  };
}

/**
 * Computes all analytics metrics required for the Reports page.
 * @param {Array<object>} allTransactions
 * @param {string} periodKey "all" or "YYYY-MM"
 */
export function calculateReportMetrics(allTransactions, periodKey) {
  const scopedTransactions =
    periodKey === "all"
      ? allTransactions
      : allTransactions.filter(
          (txn) => typeof txn.date === "string" && txn.date.startsWith(periodKey)
        );

  const income = calculateTotalIncome(scopedTransactions);
  const expenses = calculateTotalExpenses(scopedTransactions);
  const netSavings = income - expenses;

  const expenseTxns = scopedTransactions.filter((txn) => txn.type === "expense");
  const averageExpense = expenseTxns.length > 0 ? expenses / expenseTxns.length : 0;

  const categoryBreakdown = calculateCategoryExpenses(scopedTransactions);
  const highestExpenseCategory = categoryBreakdown.length > 0 ? categoryBreakdown[0] : null;

  const sortedByExpenseAmount = [...expenseTxns].sort((a, b) => b.amount - a.amount);
  const highestIndividualExpense =
    sortedByExpenseAmount.length > 0 ? sortedByExpenseAmount[0] : null;

  const monthlyTrends = calculateMonthlyTotals(allTransactions, 6);

  return {
    income,
    expenses,
    netSavings,
    averageExpense,
    expenseCount: expenseTxns.length,
    highestExpenseCategory,
    highestIndividualExpense,
    categoryBreakdown,
    monthlyTrends
  };
}

/**
 * Collects all distinct YYYY-MM months present in transactions (plus current month),
 * sorted newest-first for month selector dropdowns.
 * @param {Array<object>} transactions
 * @returns {string[]}
 */
export function getAvailableMonths(transactions) {
  const months = new Set([getCurrentMonthISO()]);
  transactions.forEach((txn) => {
    if (typeof txn.date === "string" && /^\d{4}-\d{2}/.test(txn.date)) {
      months.add(txn.date.slice(0, 7));
    }
  });
  return Array.from(months).sort((a, b) => b.localeCompare(a));
}
