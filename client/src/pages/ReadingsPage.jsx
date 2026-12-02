import { useState, useEffect, useCallback } from 'react';
import { Plus, Eye, Pencil, Trash2, Calendar, AlertCircle, X } from 'lucide-react';
import { readingService } from '../services/sweetyService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  TIME_SLOT_LABELS,
  formatDisplayDate,
  formatDateTime,
  getGlucoseStatus,
  getTodayDateString,
} from '../utils/formatters';
import { TableSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ReadingFormModal from '../components/readings/ReadingFormModal';
import ViewReadingModal from '../components/readings/ViewReadingModal';

export default function ReadingsPage() {
  const { showToast } = useToast();

  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [viewingReading, setViewingReading] = useState(null);
  const [deletingReading, setDeletingReading] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadReadings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 20 };
      if (dateFilter) {
        params.date = dateFilter;
      }
      const data = await readingService.list(params);
      setReadings(data.readings || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch readings.'));
    } finally {
      setLoading(false);
    }
  }, [page, dateFilter]);

  useEffect(() => {
    loadReadings();
  }, [loadReadings]);

  const handleCreateOrUpdate = async (payload) => {
    if (editingReading) {
      await readingService.update(editingReading.id, payload);
      showToast('Reading updated successfully.');
    } else {
      await readingService.create(payload);
      showToast('Reading added successfully.');
    }
    setEditingReading(null);
    await loadReadings();
  };

  const handleConfirmDelete = async () => {
    if (!deletingReading) return;
    setDeleteLoading(true);
    try {
      await readingService.remove(deletingReading.id);
      showToast('Reading deleted successfully.');
      setDeletingReading(null);
      await loadReadings();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete reading.'), 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Readings</h1>
          <p className="text-sm text-slate-500 mt-1">
            View, filter, edit, and manage your blood glucose history
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingReading(null);
            setFormModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Reading
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Calendar className="h-4 w-4 text-purple-600" />
            <label htmlFor="date-filter">Filter by date:</label>
          </div>
          <input
            id="date-filter"
            type="date"
            max={getTodayDateString()}
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => {
                setDateFilter('');
                setPage(1);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
        <p className="text-xs font-medium text-slate-500">
          {pagination.total} {pagination.total === 1 ? 'reading' : 'readings'} found
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : readings.length === 0 ? (
        <EmptyState
          title="No glucose readings found"
          message={
            dateFilter
              ? `No readings were recorded on ${formatDisplayDate(dateFilter)}.`
              : 'No glucose readings found for this period. Start tracking your readings to see your health trends.'
          }
          action={
            <button
              type="button"
              onClick={() => {
                setEditingReading(null);
                setFormModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Reading
            </button>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-5">Date</th>
                  <th className="py-3.5 px-5">Time Slot</th>
                  <th className="py-3.5 px-5">Glucose Value</th>
                  <th className="py-3.5 px-5">Created Date</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {readings.map((reading) => {
                  const status = getGlucoseStatus(reading.glucose_value);
                  return (
                    <tr key={reading.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-5 font-medium text-slate-900">
                        {formatDisplayDate(reading.reading_date)}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">
                        {TIME_SLOT_LABELS[reading.time_slot]}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-slate-900">
                            {reading.glucose_value} mg/dL
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${status.color}`}
                          >
                            {status.label}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-slate-500">
                        {formatDateTime(reading.created_at)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingReading(reading)}
                            className="p-2 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition cursor-pointer"
                            aria-label="View reading"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReading(reading);
                              setFormModalOpen(true);
                            }}
                            className="p-2 text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition cursor-pointer"
                            aria-label="Edit reading"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingReading(reading)}
                            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            aria-label="Delete reading"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {readings.map((reading) => {
              const status = getGlucoseStatus(reading.glucose_value);
              return (
                <div
                  key={reading.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {formatDisplayDate(reading.reading_date)}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {TIME_SLOT_LABELS[reading.time_slot]}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <p className="text-lg font-bold text-slate-900">
                      {reading.glucose_value}{' '}
                      <span className="text-xs font-normal text-slate-500">mg/dL</span>
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewingReading(reading)}
                        className="p-2 text-slate-500 hover:text-purple-600 rounded-lg"
                        aria-label="View reading"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReading(reading);
                          setFormModalOpen(true);
                        }}
                        className="p-2 text-slate-500 hover:text-teal-600 rounded-lg"
                        aria-label="Edit reading"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingReading(reading)}
                        className="p-2 text-slate-500 hover:text-rose-600 rounded-lg"
                        aria-label="Delete reading"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs font-medium text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <ReadingFormModal
        open={formModalOpen}
        initialReading={editingReading}
        onClose={() => {
          setFormModalOpen(false);
          setEditingReading(null);
        }}
        onSubmit={handleCreateOrUpdate}
      />

      <ViewReadingModal
        reading={viewingReading}
        onClose={() => setViewingReading(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingReading)}
        title="Delete Glucose Reading"
        message={
          deletingReading
            ? `Are you sure you want to delete the ${TIME_SLOT_LABELS[deletingReading.time_slot]} reading (${deletingReading.glucose_value} mg/dL) on ${formatDisplayDate(deletingReading.reading_date)}?`
            : ''
        }
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingReading(null)}
      />
    </div>
  );
}
