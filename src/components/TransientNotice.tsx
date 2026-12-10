import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export function useTransientNotice(durationMs = 10000) {
  const [notice, setNoticeState] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const setNotice = useCallback(
    (next: string | null) => {
      clearTimer();
      setNoticeState(next);
      if (next) {
        timerRef.current = window.setTimeout(() => {
          setNoticeState(null);
          timerRef.current = null;
        }, durationMs);
      }
    },
    [clearTimer, durationMs]
  );

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return [notice, setNotice] as const;
}

interface TransientNoticeProps {
  message: string | null;
  onClose: () => void;
  variant?: 'blue' | 'emerald' | 'rose';
}

export const TransientNotice: React.FC<TransientNoticeProps> = ({
  message,
  onClose,
  variant = 'blue',
}) => {
  if (!message) return null;

  const variantClasses =
    variant === 'emerald'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : variant === 'rose'
        ? 'border-rose-200 bg-rose-50 text-rose-900'
        : 'border-blue-200 bg-blue-50 text-blue-950';

  const closeClasses =
    variant === 'emerald'
      ? 'text-emerald-700 hover:text-emerald-900'
      : variant === 'rose'
        ? 'text-rose-700 hover:text-rose-900'
        : 'text-blue-700 hover:text-blue-900';

  const Icon =
    variant === 'emerald'
      ? CheckCircle2
      : variant === 'rose'
        ? AlertCircle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-16 right-6 z-50 flex max-w-md items-start justify-between gap-3 rounded-lg border px-4 py-3 text-xs font-medium shadow-lg ${variantClasses}`}
    >
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="leading-relaxed">{message}</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        className={`shrink-0 rounded p-0.5 transition-colors ${closeClasses}`}
        aria-label="关闭提示"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
