import { Calendar, Eye, Pencil, Trash2, Clock } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../common/Badge';
import { formatDate, isOverdue, isDueSoon } from '../../utils/format';

export function TaskCard({ task, onEdit, onDelete, onView }) {
  const overdue = isOverdue(task.dueDate, task.status);
  const dueSoon = isDueSoon(task.dueDate, task.status);

  return (
    <div className="card group flex h-full flex-col p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onView(task)}
            className="text-left text-base font-semibold text-slate-900 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
          >
            <span className="line-clamp-2">{task.title}</span>
          </button>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onView(task)}
            className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label={`View ${task.title}`}
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-md p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700"
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
            aria-label={`Delete ${task.title}`}
            title="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm text-slate-500">
        {task.description || <span className="italic text-slate-400">No description</span>}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <div className={`flex items-center gap-1.5 ${overdue ? 'font-medium text-red-600' : dueSoon ? 'font-medium text-amber-600' : ''}`}>
          <Calendar className="h-3.5 w-3.5" />
          <span>Due {formatDate(task.dueDate)}</span>
          {overdue && <span className="ml-1 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-700">Overdue</span>}
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          <span>Created {formatDate(task.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
