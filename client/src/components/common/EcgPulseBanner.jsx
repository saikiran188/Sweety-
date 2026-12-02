import { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';

/**
 * Animated ECG/heartbeat SVG wave paired with a smoothly counting glucose readout.
 */
export default function EcgPulseBanner({ targetValue = 98, label = 'Latest Glucose' }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Number(targetValue) || 98;
    let frameId;
    const duration = 700;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [targetValue]);

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white/80 backdrop-blur-md border border-purple-100 px-4 py-3 shadow-xs">
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-600 to-blue-500 text-white flex items-center justify-center shadow-xs">
          <Activity className="h-4.5 w-4.5 animate-pulse" />
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="text-lg font-bold text-slate-900 leading-tight">
            {displayValue}{' '}
            <span className="text-xs font-medium text-purple-600">mg/dL</span>
          </p>
        </div>
      </div>

      {/* Animated SVG ECG waveform */}
      <div className="flex-1 min-w-[110px] overflow-hidden">
        <svg
          viewBox="0 0 220 44"
          className="w-full h-9"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ecgGrad" x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#7c3aed" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <path
            d="M0 24 L42 24 L52 24 L58 14 L64 34 L72 6 L80 38 L86 24 L118 24 L126 16 L132 32 L140 8 L148 36 L154 24 L220 24"
            stroke="url(#ecgGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ecg-wave-path"
          />
        </svg>
      </div>
    </div>
  );
}
