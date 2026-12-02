import { useState, useEffect, useCallback } from 'react';
import { Calendar, AlertCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { reportService } from '../services/sweetyService';
import { extractErrorMessage } from '../services/api';
import { getTodayDateString, formatDisplayDate } from '../utils/formatters';
import ReportSectionCard from '../components/reports/ReportSectionCard';
import { CardSkeleton } from '../components/common/Skeleton';

export default function ReportsPage() {
  const today = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [daily, setDaily] = useState(null);
  const [mtd, setMtd] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dailyRes, mtdRes, monthlyRes, trendRes] = await Promise.all([
        reportService.getDaily(selectedDate),
        reportService.getMonthToDate(selectedDate),
        reportService.getMonthly(selectedDate),
        reportService.getTrend(selectedDate),
      ]);
      setDaily(dailyRes);
      setMtd(mtdRes);
      setMonthly(monthlyRes);
      setTrend(trendRes.points || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to generate reports.'));
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Health Reports</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daily, month-to-date, and previous calendar month glucose summaries
          </p>
        </div>

        <div className="flex items-center gap-2.5 bg-white border border-slate-200/80 rounded-xl px-3.5 py-2 shadow-xs">
          <Calendar className="h-4 w-4 text-purple-600" />
          <label htmlFor="report-date" className="text-xs font-semibold text-slate-600">
            Reference Date:
          </label>
          <input
            id="report-date"
            type="date"
            max={today}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value || today)}
            className="text-sm font-medium text-slate-900 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="space-y-6">
          <ReportSectionCard
            title="Daily Report"
            subtitle="Readings and summary for the selected date"
            report={daily}
            showReadingsList
          />

          <ReportSectionCard
            title="Month-to-Date Report"
            subtitle="From the 1st of the selected month through the selected date"
            report={mtd}
          />

          <ReportSectionCard
            title="Previous Month Report"
            subtitle="Complete previous calendar month summary"
            report={monthly}
          />

          {trend.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Month-to-Date Glucose Trend
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daily highest, average, and lowest values (mg/dL)
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(val) => val.slice(5)}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip labelFormatter={(label) => formatDisplayDate(label)} />
                    <Line
                      type="monotone"
                      dataKey="highest"
                      name="Highest"
                      stroke="#e11d48"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="average"
                      name="Average"
                      stroke="#7c3aed"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="lowest"
                      name="Lowest"
                      stroke="#0d9488"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
