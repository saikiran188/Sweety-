const { query } = require('../config/db');
const {
  getTodayDateString,
  getMonthToDateRange,
  getPreviousMonthRange,
} = require('../utils/dateUtils');

const EMPTY_REPORT_MESSAGE =
  'No glucose readings found for this period. Start tracking your readings to see your health trends.';

const SLOT_ORDER_SQL = `
  CASE time_slot
    WHEN 'MORNING_FASTING' THEN 1
    WHEN 'AFTER_BREAKFAST' THEN 2
    WHEN 'AFTER_LUNCH' THEN 3
    WHEN 'AFTER_DINNER' THEN 4
    ELSE 5
  END
`;

async function getAggregateStats(userId, startDate, endDate, { exclusiveEnd = false } = {}) {
  const endOperator = exclusiveEnd ? '<' : '<=';
  const result = await query(
    `SELECT
       MAX(glucose_value)::int AS highest,
       MIN(glucose_value)::int AS lowest,
       ROUND(AVG(glucose_value)::numeric, 1)::float AS average,
       COUNT(*)::int AS total_readings
     FROM glucose_readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date ${endOperator} $3`,
    [userId, startDate, endDate]
  );

  const row = result.rows[0];
  const isEmpty = row.total_readings === 0;

  return {
    highest: isEmpty ? null : row.highest,
    lowest: isEmpty ? null : row.lowest,
    average: isEmpty ? null : row.average,
    total_readings: row.total_readings,
    is_empty: isEmpty,
    empty_message: isEmpty ? EMPTY_REPORT_MESSAGE : null,
  };
}

async function getDailyReport(userId, dateParam) {
  const targetDate = dateParam || getTodayDateString();
  const stats = await getAggregateStats(userId, targetDate, targetDate);

  const readingsResult = await query(
    `SELECT id, user_id, reading_date, time_slot, glucose_value, created_at, updated_at
     FROM glucose_readings
     WHERE user_id = $1 AND reading_date = $2
     ORDER BY ${SLOT_ORDER_SQL} ASC`,
    [userId, targetDate]
  );

  return {
    date: targetDate,
    start_date: targetDate,
    end_date: targetDate,
    ...stats,
    readings: readingsResult.rows,
  };
}

async function getMonthToDateReport(userId, dateParam) {
  const targetDate = dateParam || getTodayDateString();
  const { startDate, endDate } = getMonthToDateRange(targetDate);
  const stats = await getAggregateStats(userId, startDate, endDate);

  return {
    date: targetDate,
    start_date: startDate,
    end_date: endDate,
    ...stats,
  };
}

async function getPreviousMonthReport(userId, dateParam) {
  const targetDate = dateParam || getTodayDateString();
  const { startDate, endDate, exclusiveEndDate } = getPreviousMonthRange(targetDate);
  const stats = await getAggregateStats(userId, startDate, exclusiveEndDate, {
    exclusiveEnd: true,
  });

  return {
    date: targetDate,
    start_date: startDate,
    end_date: endDate,
    ...stats,
  };
}

async function getDailyTrend(userId, dateParam) {
  const targetDate = dateParam || getTodayDateString();
  const { startDate, endDate } = getMonthToDateRange(targetDate);

  const result = await query(
    `SELECT
       reading_date AS date,
       MAX(glucose_value)::int AS highest,
       MIN(glucose_value)::int AS lowest,
       ROUND(AVG(glucose_value)::numeric, 1)::float AS average,
       COUNT(*)::int AS count
     FROM glucose_readings
     WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date <= $3
     GROUP BY reading_date
     ORDER BY reading_date ASC`,
    [userId, startDate, endDate]
  );

  return {
    start_date: startDate,
    end_date: endDate,
    points: result.rows,
  };
}

module.exports = {
  EMPTY_REPORT_MESSAGE,
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
  getDailyTrend,
};
