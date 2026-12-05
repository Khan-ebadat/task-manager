import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { InlineSpinner } from './LoadingSpinner';

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Delete task',
  message = 'Are you sure you want to delete this task? This action cannot be undone.',
  confirmLabel = 'Delete',
  loading = false,
}) {
  return (
    <Modal open={open} onClose={loading ? () => {} : onClose} title={title} maxWidth="max-w-md">
      <div className="flex gap-4">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-slate-600">{message}</p>
          <p className="mt-2 text-sm font-medium text-slate-800">This action cannot be undone.</p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button type="button" className="btn-danger" onClick={onConfirm} disabled={loading}>
          {loading && <InlineSpinner />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
