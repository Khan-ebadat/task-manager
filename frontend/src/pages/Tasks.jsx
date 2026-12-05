import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, ClipboardList, SearchX } from 'lucide-react';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { getTasks } from '../services/taskService';
import { useAppContext } from '../utils/AppContext';

export default function Tasks() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { searchValue, setSearchValue, onAddTask, onEditTask, onDeleteTask, refreshKey } = useAppContext();

  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const sortOrder = searchParams.get('sortOrder') || 'asc';

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState(searchValue);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchValue), 300);
    return () => clearTimeout(t);
  }, [searchValue]);

  // Clear search when leaving tasks page context isn't needed since component unmounts, but keep clean
  useEffect(() => {
    return () => {
      // don't forcibly clear; header manages it
    };
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sortBy: 'dueDate', sortOrder };
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      const res = await getTasks(params);
      setTasks(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [status, priority, sortOrder, debouncedSearch]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks, refreshKey]);

  const updateFilters = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearchValue('');
  };

  const hasActiveFilters = Boolean(status || priority || debouncedSearch.trim() || sortOrder !== 'asc');
  const hasAnyFilter = Boolean(status || priority || debouncedSearch.trim());

  const summary = useMemo(() => {
    const total = tasks.length;
    const label = hasAnyFilter ? 'matching task' : 'task';
    return `${total} ${label}${total === 1 ? '' : 's'}`;
  }, [tasks.length, hasAnyFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Showing <span className="font-medium text-slate-700">{summary}</span>
            {status ? <span> in <span className="font-medium text-slate-700">{status}</span></span> : ''}
          </p>
        </div>
        <button type="button" onClick={onAddTask} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      </div>

      <TaskFilters
        status={status}
        priority={priority}
        sortOrder={sortOrder}
        onChange={updateFilters}
        onClear={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {error && <ErrorMessage message={error} onRetry={fetchTasks} onDismiss={() => setError('')} />}

      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        hasAnyFilter ? (
          <EmptyState
            icon={SearchX}
            title="No matching tasks"
            description="No tasks match your current search or filters. Try adjusting your criteria."
            action={
              <button type="button" className="btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            }
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="No tasks yet"
            description="Create your first task to start organizing your work and tracking progress."
            action={
              <button type="button" className="btn-primary" onClick={onAddTask}>
                <Plus className="h-4 w-4" />
                Create your first task
              </button>
            }
          />
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onView={(t) => navigate(`/tasks/${t._id}`)}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
