import { Activity } from 'lucide-react';
import { EMPTY_REPORT_MESSAGE } from '../../utils/formatters';

export default function EmptyState({
  title = 'No readings yet',
  message = EMPTY_REPORT_MESSAGE,
  action,
}) {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
        <Activity className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
