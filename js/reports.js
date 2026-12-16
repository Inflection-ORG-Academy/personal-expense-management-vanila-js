/**
 * reports.js
 * Renders the Reports & Analytics page from transaction calculations.
 */

import { calculateReportMetrics, getAvailableMonths } from "./calculations.js";
import { formatCurrency, formatDate, formatMonthLabel } from "./utils.js";

/**
 * Populates the Reports month selector while preserving the user's current selection if valid.
 * @param {HTMLSelectElement} selectEl
 * @param {Array<object>} transactions
 * @param {string} currentValue
 * @returns {string} Active period key
 */
export function syncReportMonthOptions(selectEl, transactions, currentValue) {
  const months = getAvailableMonths(transactions);
  selectEl.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All Time";
  selectEl.appendChild(allOption);

  months.forEach((month) => {
    const opt = document.createElement("option");
    opt.value = month;
    opt.textContent = formatMonthLabel(month);
    selectEl.appendChild(opt);
  });

  const validValues = ["all", ...months];
  const nextValue = validValues.includes(currentValue)
    ? currentValue
    : months[0] || "all";
  selectEl.value = nextValue;
  return nextValue;
}

/**
 * Renders the complete Reports view using safe DOM updates.
 */
export function renderReportsView({
  transactions,
  periodKey,
  settings,
  renderCategoryBars,
  renderTrendChart
}) {
  const metrics = calculateReportMetrics(transactions, periodKey);
  const { currency, dateFormat } = settings;

  const incomeEl = document.getElementById("report-income");
  const expensesEl = document.getElementById("report-expenses");
  const netEl = document.getElementById("report-net-savings");
  const avgEl = document.getElementById("report-avg-expense");

  incomeEl.textContent = formatCurrency(metrics.income, currency);
  expensesEl.textContent = formatCurrency(metrics.expenses, currency);
  netEl.textContent = formatCurrency(metrics.netSavings, currency);
  netEl.classList.toggle("text-income", metrics.netSavings > 0);
  netEl.classList.toggle("text-expense", metrics.netSavings < 0);
  avgEl.textContent = formatCurrency(metrics.averageExpense, currency);

  const topCatTitle = document.getElementById("report-top-category");
  const topCatMeta = document.getElementById("report-top-category-amount");
  if (metrics.highestExpenseCategory) {
    topCatTitle.textContent = metrics.highestExpenseCategory.category;
    topCatMeta.textContent = `${formatCurrency(
      metrics.highestExpenseCategory.amount,
      currency
    )} (${metrics.highestExpenseCategory.percentage.toFixed(1)}% of expenses)`;
  } else {
    topCatTitle.textContent = "—";
    topCatMeta.textContent = "No expenses recorded for this period";
  }

  const topExpTitle = document.getElementById("report-top-expense");
  const topExpMeta = document.getElementById("report-top-expense-amount");
  if (metrics.highestIndividualExpense) {
    const item = metrics.highestIndividualExpense;
    topExpTitle.textContent = item.title;
    topExpMeta.textContent = `${formatCurrency(item.amount, currency)} · ${
      item.category
    } · ${formatDate(item.date, dateFormat)}`;
  } else {
    topExpTitle.textContent = "—";
    topExpMeta.textContent = "No expenses recorded for this period";
  }

  renderTrendChart(
    document.getElementById("report-trend-chart"),
    metrics.monthlyTrends,
    currency
  );

  renderCategoryBars(
    document.getElementById("report-category-breakdown"),
    metrics.categoryBreakdown,
    currency
  );
}
