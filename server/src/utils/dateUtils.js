const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns today's date in YYYY-MM-DD format using local calendar date.
 */
function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Validates that a string is a real calendar date in YYYY-MM-DD format.
 */
function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Checks whether dateStr (YYYY-MM-DD) is strictly after today's local date.
 */
function isFutureDate(dateStr) {
  return dateStr > getTodayDateString();
}

/**
 * Given YYYY-MM-DD, returns { startDate, endDate } for Month-to-Date (inclusive).
 */
function getMonthToDateRange(dateStr) {
  const [year, month] = dateStr.split('-');
  return {
    startDate: `${year}-${month}-01`,
    endDate: dateStr,
  };
}

/**
 * Given YYYY-MM-DD, returns { startDate, endDate, exclusiveEndDate }
 * for the complete previous calendar month, handling Jan->Dec & leap years.
 */
function getPreviousMonthRange(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const paddedPrevMonth = String(prevMonth).padStart(2, '0');
  const paddedCurrMonth = String(month).padStart(2, '0');

  // Day 0 of current month in UTC gives exact last day of previous month
  const lastDayOfPrevMonth = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();

  return {
    startDate: `${prevYear}-${paddedPrevMonth}-01`,
    endDate: `${prevYear}-${paddedPrevMonth}-${String(lastDayOfPrevMonth).padStart(2, '0')}`,
    exclusiveEndDate: `${year}-${paddedCurrMonth}-01`,
  };
}

module.exports = {
  getTodayDateString,
  isValidDateString,
  isFutureDate,
  getMonthToDateRange,
  getPreviousMonthRange,
};
