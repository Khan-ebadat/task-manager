import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListTodo, Clock, LoaderCircle, CheckCircle2, Plus, ArrowRight } from 'lucide-react';
import { StatCard } from '../components/dashboard/StatCard';
import { RecentTasks } from '../components/dashboard/RecentTasks';
import { UpcomingDeadlines } from '../components/dashboard/UpcomingDeadlines';
import { CompletionOverview } from '../components/dashboard/CompletionOverview';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { getTasks, getTaskStats } from '../services/taskService';
import { getGreeting } from '../utils/format';
import { useAppContext } from '../utils/AppContext';
import { useAuth } from '../utils/AuthContext';

export default function Dashboard() {
  const { onAddTask, refreshKey } = useAppContext();
  const { user } = useAuth();
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : '';
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, recentRes, allRes] = await Promise.all([
        getTaskStats(),
        getTasks({ sortBy: 'createdAt', sortOrder: 'desc', limit: 5, page: 1 }),
        getTasks({ sortBy: 'dueDate', sortOrder: 'asc' }),
      ]);
      setStats(statsRes.data || { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 });
      setRecentTasks(recentRes.data || []);
      setAllTasks(allRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            {getGreeting()}
            {firstName ? `, ${firstName}` : ''}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Here’s what’s happening</h2>
          <p className="mt-1 text-sm text-slate-500">Track your tasks, deadlines, and progress in one place.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/tasks" className="btn-secondary">
            View all tasks
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button type="button" onClick={onAddTask} className="btn-primary">
            <Plus className="h-4 w-4" />
            Quick Add Task
          </button>
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={load} onDismiss={() => setError('')} />}

      {loading ? (
        <LoadingSpinner label="Loading dashboard..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Tasks"
              value={stats.total}
              icon={ListTodo}
              color="indigo"
              subtext="All tasks in your workspace"
            />
            <StatCard
              label="Pending"
              value={stats.pending}
              icon={Clock}
              color="amber"
              subtext={stats.pending === 1 ? 'Task waiting to start' : 'Tasks waiting to start'}
            />
            <StatCard
              label="In Progress"
              value={stats.inProgress}
              icon={LoaderCircle}
              color="blue"
              subtext={stats.inProgress === 1 ? 'Task currently active' : 'Tasks currently active'}
            />
            <StatCard
              label="Completed"
              value={stats.completed}
              icon={CheckCircle2}
              color="emerald"
              subtext={stats.total > 0 ? `${Math.round((stats.completed / stats.total) * 100)}% completion rate` : 'No tasks yet'}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <RecentTasks tasks={recentTasks} />
            </div>
            <div className="xl:col-span-1">
              <CompletionOverview stats={stats} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <UpcomingDeadlines tasks={allTasks} />
            </div>
            <div className="card p-5">
              <h2 className="text-base font-semibold text-slate-900">Quick tips</h2>
              <p className="mt-0.5 text-sm text-slate-500">Make the most of TaskFlow</p>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">1</span>
                  <span>Use <span className="font-medium text-slate-800">priority levels</span> to focus on what matters most.</span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">2</span>
                  <span>Keep statuses updated so your dashboard stays accurate.</span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">3</span>
                  <span>Set realistic <span className="font-medium text-slate-800">due dates</span> to avoid overdue work.</span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">4</span>
                  <span>Use filters on the Tasks page to quickly find what you need.</span>
                </li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
