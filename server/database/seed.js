const bcrypt = require('bcrypt');
const { pool } = require('../src/config/db');

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const demoEmail = 'demo@sweety.health';
    const existing = await client.query('SELECT id FROM users WHERE email = $1', [demoEmail]);

    let userId;
    if (existing.rows.length > 0) {
      userId = existing.rows[0].id;
    } else {
      const passwordHash = await bcrypt.hash('DemoPass123!', 10);
      const userRes = await client.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
        ['Aarav Sharma', demoEmail, passwordHash]
      );
      userId = userRes.rows[0].id;
    }

    const today = new Date();
    const formatDate = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const sampleReadings = [
      { offsetDays: 0, slot: 'MORNING_FASTING', value: 98 },
      { offsetDays: 0, slot: 'AFTER_BREAKFAST', value: 138 },
      { offsetDays: 1, slot: 'MORNING_FASTING', value: 94 },
      { offsetDays: 1, slot: 'AFTER_BREAKFAST', value: 142 },
      { offsetDays: 1, slot: 'AFTER_LUNCH', value: 151 },
      { offsetDays: 1, slot: 'AFTER_DINNER', value: 132 },
      { offsetDays: 2, slot: 'MORNING_FASTING', value: 102 },
      { offsetDays: 2, slot: 'AFTER_LUNCH', value: 146 },
      { offsetDays: 32, slot: 'MORNING_FASTING', value: 105 },
      { offsetDays: 32, slot: 'AFTER_DINNER', value: 139 },
    ];

    for (const item of sampleReadings) {
      const d = new Date(today);
      d.setDate(d.getDate() - item.offsetDays);
      const readingDate = formatDate(d);

      await client.query(
        `INSERT INTO glucose_readings (user_id, reading_date, time_slot, glucose_value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, time_slot) DO NOTHING`,
        [userId, readingDate, item.slot, item.value]
      );
    }

    await client.query('COMMIT');
    console.log('Seed completed. Demo user: demo@sweety.health / DemoPass123!');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = { seed };
