import { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import {
  TIME_SLOTS,
  getTodayDateString,
  validateReadingForm,
} from '../../utils/formatters';
import { extractErrorMessage } from '../../services/api';

export default function ReadingFormModal({
  open,
  initialReading = null,
  onClose,
  onSubmit,
}) {
  const isEditing = Boolean(initialReading);

  const [readingDate, setReadingDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState('MORNING_FASTING');
  const [glucoseValue, setGlucoseValue] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setReadingDate(initialReading?.reading_date || getTodayDateString());
      setTimeSlot(initialReading?.time_slot || 'MORNING_FASTING');
      setGlucoseValue(
        initialReading?.glucose_value !== undefined ? String(initialReading.glucose_value) : ''
      );
      setFieldErrors({});
      setServerError('');
    }
  }, [open, initialReading]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const payload = {
      reading_date: readingDate,
      time_slot: timeSlot,
      glucose_value: glucoseValue,
    };

    const errors = validateReadingForm(payload);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await onSubmit({
        reading_date: readingDate,
        time_slot: timeSlot,
        glucose_value: Number(glucoseValue.trim()),
      });
      onClose();
    } catch (err) {
      setServerError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="reading-modal-title" className="text-lg font-semibold text-slate-900">
            {isEditing ? 'Edit Glucose Reading' : 'Add Glucose Reading'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm"
            >
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="reading-date"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Reading Date
            </label>
            <input
              id="reading-date"
              type="date"
              max={getTodayDateString()}
              value={readingDate}
              onChange={(e) => setReadingDate(e.target.value)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/30 ${
                fieldErrors.reading_date ? 'border-rose-400' : 'border-slate-300'
              }`}
            />
            {fieldErrors.reading_date && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.reading_date}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="time-slot"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Time Slot
            </label>
            <select
              id="time-slot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 ${
                fieldErrors.time_slot ? 'border-rose-400' : 'border-slate-300'
              }`}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
            {fieldErrors.time_slot && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.time_slot}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="glucose-value"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Glucose Value
            </label>
            <div className="relative">
              <input
                id="glucose-value"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 120"
                value={glucoseValue}
                onChange={(e) => setGlucoseValue(e.target.value)}
                className={`w-full rounded-xl border pl-3.5 pr-16 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/30 ${
                  fieldErrors.glucose_value ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                mg/dL
              </span>
            </div>
            {fieldErrors.glucose_value && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {fieldErrors.glucose_value}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-xs transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Reading'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
