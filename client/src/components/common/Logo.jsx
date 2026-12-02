import { Droplet } from 'lucide-react';

export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-600 to-teal-500 flex items-center justify-center shadow-sm">
        <Droplet className="h-5 w-5 text-white fill-white/20" />
      </div>
      {!compact && (
        <div>
          <span className="text-lg font-bold tracking-tight text-slate-900 block leading-none">
            SWEETY
          </span>
          <span className="text-[11px] font-medium text-slate-500 block mt-0.5">
            Your daily glucose companion
          </span>
        </div>
      )}
    </div>
  );
}
