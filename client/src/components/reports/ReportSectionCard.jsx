import { formatDisplayDate, TIME_SLOT_LABELS, getGlucoseStatus } from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

export default function ReportSectionCard({
  title,
  subtitle,
  report,
  showReadingsList = false,
}) {
  if (!report) return null;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span className="text-xs font-medium text-purple-700 bg-purple-50 px-3 py-1 rounded-full self-start sm:self-auto">
          {report.start_date === report.end_date
            ? formatDisplayDate(report.start_date)
            : `${formatDisplayDate(report.start_date)} – ${formatDisplayDate(report.end_date)}`}
        </span>
      </div>

      {report.is_empty ? (
        <div className="mt-5">
          <EmptyState title="No Data Available" message={report.empty_message} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
              <p className="text-xs font-medium text-slate-500">Maximum</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {report.highest}{' '}
                <span className="text-xs font-normal text-slate-500">mg/dL</span>
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
              <p className="text-xs font-medium text-slate-500">Minimum</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {report.lowest}{' '}
                <span className="text-xs font-normal text-slate-500">mg/dL</span>
              </p>
            </div>
            <div className="rounded-xl bg-purple-50/70 p-4 border border-purple-100">
              <p className="text-xs font-medium text-purple-700">Average</p>
              <p className="text-2xl font-bold text-purple-900 mt-1">
                {report.average}{' '}
                <span className="text-xs font-normal text-purple-600">mg/dL</span>
              </p>
            </div>
            <div className="rounded-xl bg-teal-50/70 p-4 border border-teal-100">
              <p className="text-xs font-medium text-teal-700">Total Readings</p>
              <p className="text-2xl font-bold text-teal-900 mt-1">
                {report.total_readings}
              </p>
            </div>
          </div>

          {showReadingsList && report.readings && report.readings.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">
                Readings for {formatDisplayDate(report.date)}
              </h3>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                {report.readings.map((reading) => {
                  const status = getGlucoseStatus(reading.glucose_value);
                  return (
                    <div
                      key={reading.id}
                      className="flex items-center justify-between px-4 py-3 bg-white"
                    >
                      <span className="text-sm font-medium text-slate-700">
                        {TIME_SLOT_LABELS[reading.time_slot]}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-900">
                          {reading.glucose_value} mg/dL
                        </span>
                        <span
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${status.color}`}
                        >
                          {status.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
