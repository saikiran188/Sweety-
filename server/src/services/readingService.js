const { pool, query } = require('../config/db');
const AppError = require('../utils/AppError');
const {
  MAX_READINGS_PER_DAY,
  TIME_SLOT_DUPLICATE_PREFIX,
} = require('../utils/constants');

const SLOT_ORDER_SQL = `
  CASE time_slot
    WHEN 'MORNING_FASTING' THEN 1
    WHEN 'AFTER_BREAKFAST' THEN 2
    WHEN 'AFTER_LUNCH' THEN 3
    WHEN 'AFTER_DINNER' THEN 4
    ELSE 5
  END
`;

async function acquireDateLock(client, userId, readingDate) {
  await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
    `${userId}:${readingDate}`,
  ]);
}

async function createReading(userId, { reading_date, time_slot, glucose_value }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await acquireDateLock(client, userId, reading_date);

    const slotCheck = await client.query(
      `SELECT id FROM glucose_readings
       WHERE user_id = $1 AND reading_date = $2 AND time_slot = $3`,
      [userId, reading_date, time_slot]
    );
    if (slotCheck.rows.length > 0) {
      throw new AppError(
        `You already have ${TIME_SLOT_DUPLICATE_PREFIX[time_slot]} reading for this date.`,
        409
      );
    }

    const countResult = await client.query(
      `SELECT COUNT(*)::int AS total
       FROM glucose_readings
       WHERE user_id = $1 AND reading_date = $2`,
      [userId, reading_date]
    );
    if (countResult.rows[0].total >= MAX_READINGS_PER_DAY) {
      throw new AppError('You can add only 4 readings per day.', 400);
    }

    const insertResult = await client.query(
      `INSERT INTO glucose_readings (user_id, reading_date, time_slot, glucose_value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, user_id, reading_date, time_slot, glucose_value, created_at, updated_at`,
      [userId, reading_date, time_slot, glucose_value]
    );

    await client.query('COMMIT');
    return insertResult.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getReadings(userId, { date, startDate, endDate, page, limit } = {}) {
  const conditions = ['user_id = $1'];
  const params = [userId];

  if (date) {
    params.push(date);
    conditions.push(`reading_date = $${params.length}`);
  } else {
    if (startDate) {
      params.push(startDate);
      conditions.push(`reading_date >= $${params.length}`);
    }
    if (endDate) {
      params.push(endDate);
      conditions.push(`reading_date <= $${params.length}`);
    }
  }

  const whereClause = conditions.join(' AND ');

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM glucose_readings WHERE ${whereClause}`,
    params
  );
  const total = countResult.rows[0].total;

  let paginationSql = '';
  const dataParams = [...params];
  const currentPage = page || 1;
  const pageLimit = limit || null;

  if (pageLimit) {
    const offset = (currentPage - 1) * pageLimit;
    dataParams.push(pageLimit, offset);
    paginationSql = `LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`;
  }

  const dataResult = await query(
    `SELECT id, user_id, reading_date, time_slot, glucose_value, created_at, updated_at
     FROM glucose_readings
     WHERE ${whereClause}
     ORDER BY reading_date DESC, ${SLOT_ORDER_SQL} ASC
     ${paginationSql}`,
    dataParams
  );

  return {
    readings: dataResult.rows,
    pagination: {
      total,
      page: currentPage,
      limit: pageLimit || total || 0,
      totalPages: pageLimit ? Math.max(1, Math.ceil(total / pageLimit)) : 1,
    },
  };
}

async function getReadingById(userId, readingId) {
  const result = await query(
    `SELECT id, user_id, reading_date, time_slot, glucose_value, created_at, updated_at
     FROM glucose_readings
     WHERE id = $1 AND user_id = $2`,
    [readingId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Reading not found.', 404);
  }

  return result.rows[0];
}

async function updateReading(userId, readingId, { reading_date, time_slot, glucose_value }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existingResult = await client.query(
      `SELECT id, reading_date, time_slot, glucose_value
       FROM glucose_readings
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [readingId, userId]
    );

    if (existingResult.rows.length === 0) {
      throw new AppError('Reading not found.', 404);
    }

    const existing = existingResult.rows[0];
    const datesToLock =
      existing.reading_date === reading_date
        ? [reading_date]
        : [existing.reading_date, reading_date].sort();

    for (const d of datesToLock) {
      await acquireDateLock(client, userId, d);
    }

    const slotConflict = await client.query(
      `SELECT id FROM glucose_readings
       WHERE user_id = $1 AND reading_date = $2 AND time_slot = $3 AND id != $4`,
      [userId, reading_date, time_slot, readingId]
    );
    if (slotConflict.rows.length > 0) {
      throw new AppError(
        `You already have ${TIME_SLOT_DUPLICATE_PREFIX[time_slot]} reading for this date.`,
        409
      );
    }

    if (existing.reading_date !== reading_date) {
      const countResult = await client.query(
        `SELECT COUNT(*)::int AS total
         FROM glucose_readings
         WHERE user_id = $1 AND reading_date = $2`,
        [userId, reading_date]
      );
      if (countResult.rows[0].total >= MAX_READINGS_PER_DAY) {
        throw new AppError('You can add only 4 readings per day.', 400);
      }
    }

    const updateResult = await client.query(
      `UPDATE glucose_readings
       SET reading_date = $1, time_slot = $2, glucose_value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING id, user_id, reading_date, time_slot, glucose_value, created_at, updated_at`,
      [reading_date, time_slot, glucose_value, readingId, userId]
    );

    await client.query('COMMIT');
    return updateResult.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function deleteReading(userId, readingId) {
  const result = await query(
    `DELETE FROM glucose_readings
     WHERE id = $1 AND user_id = $2
     RETURNING id`,
    [readingId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Reading not found.', 404);
  }

  return { id: result.rows[0].id };
}

module.exports = {
  createReading,
  getReadings,
  getReadingById,
  updateReading,
  deleteReading,
};
