const TIME_SLOTS = [
  'MORNING_FASTING',
  'AFTER_BREAKFAST',
  'AFTER_LUNCH',
  'AFTER_DINNER',
];

const TIME_SLOT_LABELS = {
  MORNING_FASTING: 'Morning fasting',
  AFTER_BREAKFAST: 'After breakfast',
  AFTER_LUNCH: 'After lunch',
  AFTER_DINNER: 'After dinner',
};

const TIME_SLOT_DUPLICATE_PREFIX = {
  MORNING_FASTING: 'a Morning fasting',
  AFTER_BREAKFAST: 'an After breakfast',
  AFTER_LUNCH: 'an After lunch',
  AFTER_DINNER: 'an After dinner',
};

const MAX_READINGS_PER_DAY = 4;
const MIN_GLUCOSE_VALUE = 40;
const MAX_GLUCOSE_VALUE = 600;

module.exports = {
  TIME_SLOTS,
  TIME_SLOT_LABELS,
  TIME_SLOT_DUPLICATE_PREFIX,
  MAX_READINGS_PER_DAY,
  MIN_GLUCOSE_VALUE,
  MAX_GLUCOSE_VALUE,
};
