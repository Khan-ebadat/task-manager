export function StatCard({ label, value, icon: Icon, color = 'indigo', subtext }) {
  const colorMap = {
    indigo: { iconBg: 'bg-indigo-50 text-indigo-600', ring: 'ring-indigo-100' },
    amber: { iconBg: 'bg-amber-50 text-amber-600', ring: 'ring-amber-100' },
    blue: { iconBg: 'bg-blue-50 text-blue-600', ring: 'ring-blue-100' },
    emerald: { iconBg: 'bg-emerald-50 text-emerald-600', ring: 'ring-emerald-100' },
  };
  const c = colorMap[color] || colorMap.indigo;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          {subtext && <p className="mt-2 text-xs text-slate-500">{subtext}</p>}
        </div>
        <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ring-1 ${c.iconBg} ${c.ring}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
