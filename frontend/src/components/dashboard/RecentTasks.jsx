import { Link } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../common/Badge';
import { formatDate, isOverdue } from '../../utils/format';

export function RecentTasks({ tasks }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Recent tasks</h2>
          <p className="mt-0.5 text-sm text-slate-500">Your latest task activity</p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-slate-500">No tasks yet. Create your first task to get started.</div>
      ) : (
        <div className="divide-y divide-slate-100">
          {tasks.map((task) => {
            const overdue = isOverdue(task.dueDate, task.status);
            return (
              <Link
                key={task._id}
                to={`/tasks/${task._id}`}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                  <div className={`mt-1 flex items-center gap-1.5 text-xs ${overdue ? 'text-red-600' : 'text-slate-500'}`}>
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Due {formatDate(task.dueDate)}</span>
                    {overdue && <span className="font-medium">(Overdue)</span>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
