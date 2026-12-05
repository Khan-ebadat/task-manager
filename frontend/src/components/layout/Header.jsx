import { Menu, Search, Plus, CalendarDays, LogOut } from 'lucide-react';
import { formatDateLong } from '../../utils/format';

const initialsFor = (name) => {
  const parts = String(name || 'U')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  return parts.map((part) => part[0].toUpperCase()).join('') || 'U';
};

export function Header({
  title,
  subtitle,
  onMenuClick,
  searchValue,
  onSearchChange,
  onAddTask,
  showSearch = false,
  user,
  onLogout,
}) {
  const today = formatDateLong(new Date());

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold text-slate-900 sm:text-xl">{title}</h1>
          {subtitle && <p className="hidden truncate text-sm text-slate-500 sm:block">{subtitle}</p>}
        </div>

        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 xl:flex">
          <CalendarDays className="h-4 w-4 text-slate-400" />
          <span>{today}</span>
        </div>

        {showSearch && (
          <div className="relative hidden w-full max-w-xs lg:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks..."
              className="input-field py-2 pl-9 pr-3"
              aria-label="Search tasks"
            />
          </div>
        )}

        <button type="button" onClick={onAddTask} className="btn-primary whitespace-nowrap">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add New Task</span>
          <span className="sm:hidden">Add</span>
        </button>

        <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:pl-3">
          <div className="hidden text-right md:block">
            <p className="max-w-[150px] truncate text-sm font-medium text-slate-800">{user?.name}</p>
            <p className="max-w-[150px] truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700"
            title={user?.name}
            aria-hidden="true"
          >
            {initialsFor(user?.name)}
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="border-t border-slate-100 px-4 py-3 lg:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks..."
              className="input-field py-2 pl-9 pr-3"
              aria-label="Search tasks"
            />
          </div>
        </div>
      )}
    </header>
  );
}
