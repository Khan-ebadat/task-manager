import { Filter, X } from 'lucide-react';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../../utils/constants';

export function TaskFilters({ status, priority, sortOrder, onChange, onClear, hasActiveFilters }) {
  return (
    <div className="card p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Filter className="h-4 w-4 text-slate-400" />
          <span>Filter tasks</span>
          {hasActiveFilters && (
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
              Active
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end">
          <div className="lg:w-44">
            <label htmlFor="filter-status" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">
              Status
            </label>
            <select
              id="filter-status"
              className="input-field py-2"
              value={status}
              onChange={(e) => onChange({ status: e.target.value })}
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="lg:w-44">
            <label htmlFor="filter-priority" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">
              Priority
            </label>
            <select
              id="filter-priority"
              className="input-field py-2"
              value={priority}
              onChange={(e) => onChange({ priority: e.target.value })}
            >
              <option value="">All priorities</option>
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="lg:w-48">
            <label htmlFor="filter-sort" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-500">
              Sort by due date
            </label>
            <select
              id="filter-sort"
              className="input-field py-2"
              value={sortOrder}
              onChange={(e) => onChange({ sortOrder: e.target.value })}
            >
              <option value="asc">Due date (soonest)</option>
              <option value="desc">Due date (latest)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={onClear}
              className="btn-secondary w-full justify-center py-2 lg:w-auto"
              disabled={!hasActiveFilters}
            >
              <X className="h-4 w-4" />
              Clear filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
