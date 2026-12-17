/**
 * utils.js
 * Pure utility functions for formatting, date manipulation, ID generation,
 * validation, and file downloads.
 */

const MONTH_SHORT_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const MONTH_FULL_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

/**
 * Generates a unique identifier using the browser's built-in crypto.randomUUID().
 * Falls back to timestamp + random hex only if an older environment lacks randomUUID.
 * @param {string} [prefix=""] Optional prefix such as "txn_" or "budget_"
 * @returns {string}
 */
export function generateId(prefix = "") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}${crypto.randomUUID()}`;
  }
  const randomPart = Math.random().toString(16).slice(2, 10);
  return `${prefix}${Date.now()}-${randomPart}`;
}

/**
 * Returns today's local date in YYYY-MM-DD format.
 * @returns {string}
 */
export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns the current local month in YYYY-MM format.
 * @returns {string}
 */
export function getCurrentMonthISO() {
  return getTodayISO().slice(0, 7);
}

/**
 * Given a YYYY-MM string, returns the previous calendar month in YYYY-MM format.
 * @param {string} monthIso
 * @returns {string}
 */
export function getPreviousMonthISO(monthIso) {
  const [yearStr, monthStr] = monthIso.split("-");
  let year = Number(yearStr);
  let month = Number(monthStr) - 1;

  if (month < 1) {
    month = 12;
    year -= 1;
  }

  return `${year}-${String(month).padStart(2, "0")}`;
}

/**
 * Validates that a string is a real YYYY-MM-DD calendar date.
 * @param {string} dateStr
 * @returns {boolean}
 */
export function isValidDateString(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Formats a numeric amount according to the user's selected display currency.
 * Underlying stored numbers are never modified when switching display currency.
 * @param {number} amount
 * @param {string} [currency="INR"]
 * @returns {string}
 */
export function formatCurrency(amount, currency = "INR") {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const localeMap = {
    INR: "en-IN",
    USD: "en-US",
    EUR: "en-IE"
  };
  const validCurrency = localeMap[currency] ? currency : "INR";

  return new Intl.NumberFormat(localeMap[validCurrency], {
    style: "currency",
    currency: validCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(safeAmount);
}

/**
 * Formats an ISO date string (YYYY-MM-DD) using the preferred display format.
 * @param {string} isoDate
 * @param {string} [format="DD MMM YYYY"]
 * @returns {string}
 */
export function formatDate(isoDate, format = "DD MMM YYYY") {
  if (!isValidDateString(isoDate)) {
    return isoDate || "—";
  }

  const [year, month, day] = isoDate.split("-");
  const monthIndex = Number(month) - 1;

  if (format === "YYYY-MM-DD") {
    return isoDate;
  }
  if (format === "MM/DD/YYYY") {
    return `${month}/${day}/${year}`;
  }
  // Default: DD MMM YYYY
  return `${day} ${MONTH_SHORT_NAMES[monthIndex]} ${year}`;
}

/**
 * Formats a YYYY-MM month key into a human-readable label like "Dec 2026" or "December 2026".
 * @param {string} monthIso
 * @param {boolean} [short=false]
 * @returns {string}
 */
export function formatMonthLabel(monthIso, short = false) {
  if (typeof monthIso !== "string" || !/^\d{4}-\d{2}$/.test(monthIso)) {
    return monthIso || "—";
  }
  const [year, month] = monthIso.split("-");
  const idx = Number(month) - 1;
  const names = short ? MONTH_SHORT_NAMES : MONTH_FULL_NAMES;
  return `${names[idx] || month} ${year}`;
}

/**
 * Escapes a single cell value for safe RFC-4180 CSV output.
 * Wraps values containing commas, quotes, or newlines in double quotes and doubles internal quotes.
 * @param {string|number|null|undefined} value
 * @returns {string}
 */
export function escapeCSVField(value) {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Triggers a browser file download from an in-memory string.
 * @param {string} content
 * @param {string} filename
 * @param {string} mimeType
 */
export function downloadTextFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
