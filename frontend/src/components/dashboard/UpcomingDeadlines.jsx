import { Link } from 'react-router-dom';
import { CalendarClock, AlertCircle } from 'lucide-react';
import { formatDate, isOverdue, isDueSoon } from '../../utils/format';

export function UpcomingDeadlines({ tasks }) {
  // Only not-completed tasks with due dates, sorted by due date asc
  const upcoming = tasks
    .filter((t) => t.status !== 'Completed' && t.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  return (
    <div className="card">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-900">Upcoming deadlines</h2>
        <p className="mt-0.5 text-sm text-slate-500">Tasks that need your attention soon</p>
      </div>

      {upcoming.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CalendarClock className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-700">All caught up</p>
          <p className="mt-1 text-sm text-slate-500">No upcoming deadlines right now.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {upcoming.map((task) => {
            const overdue = isOverdue(task.dueDate, task.status);
            const dueSoon = isDueSoon(task.dueDate, task.status);
            return (
              <li key={task._id}>
                <Link to={`/tasks/${task._id}`} className="flex items-start gap-3 px-5 py-4 hover:bg-slate-50">
                  <div className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                    overdue ? 'bg-red-50 text-red-600' : dueSoon ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {overdue ? <AlertCircle className="h-4 w-4" /> : <CalendarClock className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                    <p className={`mt-0.5 text-xs ${overdue ? 'font-medium text-red-600' : dueSoon ? 'font-medium text-amber-600' : 'text-slate-500'}`}>
                      {overdue ? 'Overdue · ' : dueSoon ? 'Due soon · ' : 'Due '}
                      {formatDate(task.dueDate)}
                    </p>
                  </div>
                  <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    task.priority === 'High' ? 'bg-rose-50 text-rose-700' : task.priority === 'Medium' ? 'bg-orange-50 text-orange-700' : 'bg-sky-50 text-sky-700'
                  }`}>
                    {task.priority}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
