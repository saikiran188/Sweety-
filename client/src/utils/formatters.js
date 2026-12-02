export const TIME_SLOTS = [
  { value: 'MORNING_FASTING', label: 'Morning fasting' },
  { value: 'AFTER_BREAKFAST', label: 'After breakfast' },
  { value: 'AFTER_LUNCH', label: 'After lunch' },
  { value: 'AFTER_DINNER', label: 'After dinner' },
];

export const TIME_SLOT_LABELS = {
  MORNING_FASTING: 'Morning fasting',
  AFTER_BREAKFAST: 'After breakfast',
  AFTER_LUNCH: 'After lunch',
  AFTER_DINNER: 'After dinner',
};

export const EMPTY_REPORT_MESSAGE =
  'No glucose readings found for this period. Start tracking your readings to see your health trends.';

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(year, month - 1, day);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoStr) {
  if (!isoStr) return '';
  return new Date(isoStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getGlucoseStatus(value) {
  if (value < 70) {
    return { label: 'Low', color: 'bg-amber-50 text-amber-700 border-amber-200' };
  }
  if (value <= 140) {
    return { label: 'In Range', color: 'bg-teal-50 text-teal-700 border-teal-200' };
  }
  if (value <= 180) {
    return { label: 'Elevated', color: 'bg-purple-50 text-purple-700 border-purple-200' };
  }
  return { label: 'High', color: 'bg-rose-50 text-rose-700 border-rose-200' };
}

export function validateReadingForm({ reading_date, time_slot, glucose_value }) {
  const errors = {};
  const today = getTodayDateString();

  if (!reading_date) {
    errors.reading_date = 'Please select a reading date.';
  } else if (reading_date > today) {
    errors.reading_date = 'Date cannot be in the future.';
  }

  if (!time_slot) {
    errors.time_slot = 'Please select a time slot.';
  }

  const raw = glucose_value === undefined || glucose_value === null ? '' : String(glucose_value).trim();
  if (raw === '') {
    errors.glucose_value = 'Please enter a glucose value.';
  } else if (!/^-?\d+$/.test(raw)) {
    errors.glucose_value = 'Value must be between 40 and 600 mg/dl.';
  } else {
    const num = Number(raw);
    if (!Number.isInteger(num) || num < 40 || num > 600) {
      errors.glucose_value = 'Value must be between 40 and 600 mg/dl.';
    }
  }

  return errors;
}
