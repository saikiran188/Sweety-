const {
  getTodayDateString,
  isValidDateString,
  isFutureDate,
  getMonthToDateRange,
  getPreviousMonthRange,
} = require('../src/utils/dateUtils');
const { readingPayloadSchema } = require('../src/validators/readingValidator');

describe('Date Utilities', () => {
  test('isValidDateString validates real calendar dates and rejects invalid ones', () => {
    expect(isValidDateString('2026-10-15')).toBe(true);
    expect(isValidDateString('2024-02-29')).toBe(true); // Leap year
    expect(isValidDateString('2025-02-29')).toBe(false); // Non-leap year
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('2026-04-31')).toBe(false);
    expect(isValidDateString('15-10-2026')).toBe(false);
  });

  test('getMonthToDateRange returns 1st of month through selected date inclusive', () => {
    expect(getMonthToDateRange('2026-10-15')).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-15',
    });
  });

  test('getPreviousMonthRange handles standard months, Jan->Dec boundary, and leap years', () => {
    expect(getPreviousMonthRange('2026-10-15')).toEqual({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      exclusiveEndDate: '2026-10-01',
    });

    expect(getPreviousMonthRange('2026-01-10')).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
      exclusiveEndDate: '2026-01-01',
    });

    expect(getPreviousMonthRange('2024-03-05')).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
      exclusiveEndDate: '2024-03-01',
    });
  });

  test('isFutureDate correctly detects future dates relative to local today', () => {
    const today = getTodayDateString();
    expect(isFutureDate(today)).toBe(false);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(tomorrow.getDate()).padStart(2, '0')}`;
    expect(isFutureDate(tomorrowStr)).toBe(true);
  });
});

describe('Reading Validator Rules', () => {
  const today = getTodayDateString();

  test('rejects missing glucose_value with exact message', () => {
    const res = readingPayloadSchema.safeParse({
      reading_date: today,
      time_slot: 'MORNING_FASTING',
    });
    expect(res.success).toBe(false);
    expect(res.error.issues[0].message).toBe('Please enter a glucose value.');
  });

  test('rejects values below 40, above 600, and decimals with exact message', () => {
    for (const badVal of [39, 601, 120.5, 'abc', true]) {
      const res = readingPayloadSchema.safeParse({
        reading_date: today,
        time_slot: 'AFTER_LUNCH',
        glucose_value: badVal,
      });
      expect(res.success).toBe(false);
      expect(res.error.issues[0].message).toBe('Value must be between 40 and 600 mg/dl.');
    }
  });

  test('accepts boundary values 40 and 600', () => {
    for (const okVal of [40, 600, '145']) {
      const res = readingPayloadSchema.safeParse({
        reading_date: today,
        time_slot: 'AFTER_LUNCH',
        glucose_value: okVal,
      });
      expect(res.success).toBe(true);
    }
  });
});
