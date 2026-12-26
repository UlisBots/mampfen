import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
    >
      <div className="flex items-center gap-3 rounded-2xl bg-sage-800 px-4 py-3.5 text-base font-medium text-white shadow-lg">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-sage-200" />
        <span>{message}</span>
      </div>
    </div>
  );
};
