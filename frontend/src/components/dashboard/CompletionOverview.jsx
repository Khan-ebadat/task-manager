export function CompletionOverview({ stats }) {
  const total = stats.total || 0;
  const completed = stats.completed || 0;
  const inProgress = stats.inProgress || 0;
  const pending = stats.pending || 0;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  const segments = [
    { label: 'Completed', value: completed, color: 'bg-emerald-500', text: 'text-emerald-700' },
    { label: 'In Progress', value: inProgress, color: 'bg-amber-500', text: 'text-amber-700' },
    { label: 'Pending', value: pending, color: 'bg-slate-300', text: 'text-slate-700' },
  ];

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Completion overview</h2>
          <p className="mt-0.5 text-sm text-slate-500">How your work is progressing</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-slate-900">{percent}%</p>
          <p className="text-xs text-slate-500">complete</p>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
          {total > 0 ? (
            segments.map((seg) =>
              seg.value > 0 ? (
                <div
                  key={seg.label}
                  className={`${seg.color} transition-all`}
                  style={{ width: `${(seg.value / total) * 100}%` }}
                  title={`${seg.label}: ${seg.value}`}
                />
              ) : null
            )
          ) : (
            <div className="h-full w-full bg-slate-100" />
          )}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${seg.color}`} />
              <span className="text-slate-600">{seg.label}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-medium text-slate-900">{seg.value}</span>
              <span className="w-10 text-right text-xs text-slate-400">
                {total === 0 ? '0%' : `${Math.round((seg.value / total) * 100)}%`}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-lg bg-slate-50 px-4 py-3">
        <p className="text-xs text-slate-600">
          {total === 0
            ? 'Create tasks to see your progress overview.'
            : completed === total
            ? 'Great work — all tasks are completed!'
            : `${total - completed} task${total - completed === 1 ? '' : 's'} remaining to complete.`}
        </p>
      </div>
    </div>
  );
}
