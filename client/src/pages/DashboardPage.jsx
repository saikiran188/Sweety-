import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Activity,
  Hash,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { readingService, reportService } from '../services/sweetyService';
import { extractErrorMessage } from '../services/api';
import {
  getTodayDateString,
  formatDisplayDate,
  TIME_SLOT_LABELS,
  getGlucoseStatus,
} from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';
import { CardSkeleton, TableSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ReadingFormModal from '../components/readings/ReadingFormModal';
import SweetyHero3D from '../components/three/SweetyHero3D';
import EcgPulseBanner from '../components/common/EcgPulseBanner';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const today = getTodayDateString();

  const [dailyReport, setDailyReport] = useState(null);
  const [recentReadings, setRecentReadings] = useState([]);
  const [trendPoints, setTrendPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [daily, recent, trend] = await Promise.all([
        reportService.getDaily(today),
        readingService.list({ page: 1, limit: 6 }),
        reportService.getTrend(today),
      ]);
      setDailyReport(daily);
      setRecentReadings(recent.readings || []);
      setTrendPoints(trend.points || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateReading = async (payload) => {
    await readingService.create(payload);
    showToast('Reading added successfully.');
    await loadDashboard();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Today is {formatDisplayDate(today)} &middot; Here is your glucose summary
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Reading
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3D Sweety Visual & Animated ECG Pulse */}
      <div className="relative overflow-hidden rounded-2xl border border-purple-100 bg-gradient-to-r from-blue-50/90 via-white/95 to-purple-50/90 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-5 items-center">
          <div className="md:col-span-3 p-5 sm:p-6 space-y-4">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-purple-700">
                SWEETY 3D Companion
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-2">
                Track &middot; Monitor &middot; Live Healthy
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Real-time glucose insights with your recent readings visualized in 3D.
              </p>
            </div>
            <EcgPulseBanner
              targetValue={
                dailyReport?.average ??
                recentReadings[0]?.glucose_value ??
                98
              }
              label={dailyReport?.average ? "Today's Avg" : 'Reference Glucose'}
            />
          </div>
          <div className="md:col-span-2 h-48 sm:h-52">
            <SweetyHero3D
              className="w-full h-full"
              barValues={recentReadings.slice(0, 5).map((r) => r.glucose_value)}
              showChartBars
              compact
            />
          </div>
        </div>
      </div>

      {/* Today's Stats */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Highest Today"
            value={dailyReport?.highest}
            unit="mg/dL"
            subtitle={dailyReport?.is_empty ? 'No readings today' : 'Peak reading today'}
            icon={TrendingUp}
            accent="rose"
          />
          <StatCard
            title="Lowest Today"
            value={dailyReport?.lowest}
            unit="mg/dL"
            subtitle={dailyReport?.is_empty ? 'No readings today' : 'Lowest reading today'}
            icon={TrendingDown}
            accent="teal"
          />
          <StatCard
            title="Average Today"
            value={dailyReport?.average}
            unit="mg/dL"
            subtitle={dailyReport?.is_empty ? 'No readings today' : 'Daily mean value'}
            icon={Activity}
            accent="purple"
          />
          <StatCard
            title="Total Readings"
            value={dailyReport?.total_readings ?? 0}
            subtitle="Maximum 4 per day"
            icon={Hash}
            accent="amber"
          />
        </div>
      )}

      {/* Today's Readings & Monthly Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Today&apos;s Readings</h2>
            <span className="text-xs font-medium text-slate-500">
              {dailyReport?.total_readings ?? 0} / 4 slots
            </span>
          </div>

          {loading ? (
            <TableSkeleton rows={3} />
          ) : dailyReport?.readings?.length > 0 ? (
            <div className="space-y-3">
              {dailyReport.readings.map((reading) => {
                const status = getGlucoseStatus(reading.glucose_value);
                return (
                  <div
                    key={reading.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {TIME_SLOT_LABELS[reading.time_slot]}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatDisplayDate(reading.reading_date)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-slate-900">
                        {reading.glucose_value}{' '}
                        <span className="text-xs font-normal text-slate-500">mg/dL</span>
                      </p>
                      <span
                        className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No readings logged today"
              message="Add your morning fasting or post-meal glucose reading to track today's progress."
              action={
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Log First Reading
                </button>
              }
            />
          )}
        </div>

        {/* Monthly Trend Chart */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Month-to-Date Trend</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily average glucose (mg/dL) for the current month
              </p>
            </div>
            <Link
              to="/reports"
              className="text-xs font-semibold text-purple-600 hover:text-purple-700 inline-flex items-center gap-1"
            >
              Full Reports
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {trendPoints.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendPoints} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="glucoseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(val) => val.slice(5)}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val) => [`${val} mg/dL`, 'Daily Avg']}
                    labelFormatter={(label) => formatDisplayDate(label)}
                  />
                  <Area
                    type="monotone"
                    dataKey="average"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    fill="url(#glucoseGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-center px-4">
              <p className="text-sm text-slate-500 max-w-sm">
                No glucose readings found for this month yet. Add readings to visualize your daily trend.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Reading History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Reading History</h2>
          <Link
            to="/readings"
            className="text-xs font-semibold text-purple-600 hover:text-purple-700 inline-flex items-center gap-1"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={4} />
        ) : recentReadings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 px-4">Time Slot</th>
                  <th className="py-3 px-4">Glucose</th>
                  <th className="py-3 pl-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentReadings.map((reading) => {
                  const status = getGlucoseStatus(reading.glucose_value);
                  return (
                    <tr key={reading.id} className="hover:bg-slate-50/60">
                      <td className="py-3 pr-4 font-medium text-slate-900">
                        {formatDisplayDate(reading.reading_date)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {TIME_SLOT_LABELS[reading.time_slot]}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {reading.glucose_value} mg/dL
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${status.color}`}
                        >
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No reading history"
            message="Once you record your blood glucose readings, your most recent entries will appear here."
          />
        )}
      </div>

      <ReadingFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateReading}
      />
    </div>
  );
}
