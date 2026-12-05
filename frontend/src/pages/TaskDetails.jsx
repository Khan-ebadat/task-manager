import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Pencil,
  Trash2,
  Flag,
  Activity,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { getTaskById } from '../services/taskService';
import { formatDate, formatDateLong, isOverdue } from '../utils/format';
import { useAppContext } from '../utils/AppContext';

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { onEditTask, onDeleteTask, refreshKey } = useAppContext();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getTaskById(id);
      setTask(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load task.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  // When editing from details, we want to refresh after save (refreshKey changes)
  // When deleting from details, the app will navigate away after delete
  const handleEdit = () => {
    if (task) onEditTask(task);
  };

  const handleDelete = () => {
    if (task) onDeleteTask(task, { redirectTo: '/tasks' });
  };

  if (loading) {
    return <LoadingSpinner label="Loading task details..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate('/tasks')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tasks
        </button>
        <ErrorMessage message={error} onRetry={load} />
        <div className="card px-6 py-10 text-center">
          <p className="text-sm text-slate-500">The task you’re looking for may have been deleted or doesn’t exist.</p>
          <Link to="/tasks" className="btn-primary mt-4 inline-flex">
            Go to Tasks
          </Link>
        </div>
      </div>
    );
  }

  if (!task) return null;

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{task.title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            {overdue && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-200">
                <AlertCircle className="h-3.5 w-3.5" />
                Overdue
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={handleEdit} className="btn-secondary">
            <Pencil className="h-4 w-4" />
            Edit
          </button>
          <button type="button" onClick={handleDelete} className="btn-danger">
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="card p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-slate-400" />
              Description
            </div>
            <div className="mt-4">
              {task.description ? (
                <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">{task.description}</p>
              ) : (
                <p className="text-sm italic text-slate-400">No description provided for this task.</p>
              )}
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Activity className="h-4 w-4 text-slate-400" />
              Activity
            </div>
            <div className="mt-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 h-2 w-2 rounded-full bg-indigo-500" />
                <div>
                  <p className="text-sm text-slate-700">Task created</p>
                  <p className="text-xs text-slate-500">{formatDateLong(task.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 h-2 w-2 rounded-full bg-slate-300" />
                <div>
                  <p className="text-sm text-slate-700">Last updated</p>
                  <p className="text-xs text-slate-500">{formatDateLong(task.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-slate-900">Task information</h3>
            <dl className="mt-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                  <Activity className="h-4 w-4" />
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Status</dt>
                  <dd className="mt-1"><StatusBadge status={task.status} /></dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                  <Flag className="h-4 w-4" />
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Priority</dt>
                  <dd className="mt-1"><PriorityBadge priority={task.priority} /></dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${overdue ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-500'}`}>
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Due date</dt>
                  <dd className={`mt-1 text-sm ${overdue ? 'font-medium text-red-600' : 'text-slate-800'}`}>
                    {formatDateLong(task.dueDate)}
                    {overdue && <span className="ml-2 text-xs font-medium">(Overdue)</span>}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Created</dt>
                  <dd className="mt-1 text-sm text-slate-800">{formatDateLong(task.createdAt)}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Last updated</dt>
                  <dd className="mt-1 text-sm text-slate-800">{formatDateLong(task.updatedAt)}</dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
