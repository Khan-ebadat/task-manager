import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const styles = {
  success: 'border-emerald-200 bg-white text-slate-800',
  error: 'border-red-200 bg-white text-slate-800',
  info: 'border-indigo-200 bg-white text-slate-800',
};

const iconStyles = {
  success: 'text-emerald-600 bg-emerald-50',
  error: 'text-red-600 bg-red-50',
  info: 'text-indigo-600 bg-indigo-50',
};

export function Toast({ toast, onClose }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (toast) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(() => onClose(), 200);
      }, toast.duration || 3500);
      return () => clearTimeout(timer);
    }
  }, [toast, onClose]);

  if (!toast) return null;
  const Icon = icons[toast.type] || Info;

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm flex-col gap-2">
      <div
        className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all duration-200 ${
          styles[toast.type] || styles.info
        } ${show ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`}
        role="status"
        aria-live="polite"
      >
        <div className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${iconStyles[toast.type] || iconStyles.info}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 pt-0.5">
          {toast.title && <p className="text-sm font-semibold text-slate-900">{toast.title}</p>}
          <p className="text-sm text-slate-600">{toast.message}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShow(false);
            setTimeout(onClose, 150);
          }}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
