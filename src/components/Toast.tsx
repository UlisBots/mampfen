import React from 'react';
import { CheckCircle2, Undo2 } from 'lucide-react';

export interface ToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toast: ToastState | null;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-ink-900 px-4 py-3 text-sm font-medium text-canvas shadow-lg">
        <div className="flex min-w-0 items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" />
          <span className="truncate">{toast.message}</span>
        </div>

        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            onClick={toast.onAction}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl bg-accent px-3 text-xs font-bold text-accent-contrast hover:bg-accent-hover"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>{toast.actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
