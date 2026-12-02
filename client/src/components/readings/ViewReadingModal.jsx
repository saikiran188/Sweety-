import { X } from 'lucide-react';
import {
  TIME_SLOT_LABELS,
  formatDisplayDate,
  formatDateTime,
  getGlucoseStatus,
} from '../../utils/formatters';

export default function ViewReadingModal({ reading, onClose }) {
  if (!reading) return null;
  const status = getGlucoseStatus(reading.glucose_value);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Reading Details</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Glucose Level
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {reading.glucose_value}{' '}
                <span className="text-sm font-medium text-slate-500">mg/dL</span>
              </p>
            </div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${status.color}`}
            >
              {status.label}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Reading Date</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {formatDisplayDate(reading.reading_date)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Time Slot</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {TIME_SLOT_LABELS[reading.time_slot]}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Recorded On</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {formatDateTime(reading.created_at)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Last Updated</dt>
              <dd className="font-medium text-slate-900 mt-0.5">
                {formatDateTime(reading.updated_at)}
              </dd>
            </div>
          </dl>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
