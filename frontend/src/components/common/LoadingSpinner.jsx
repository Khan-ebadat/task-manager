export function LoadingSpinner({ size = 'md', label = 'Loading...' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-[3px]',
  };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12" role="status" aria-live="polite">
      <div
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-slate-200 border-t-indigo-600`}
      />
      {label && <p className="text-sm text-slate-500">{label}</p>}
    </div>
  );
}

export function InlineSpinner({ className = 'h-4 w-4' }) {
  return (
    <span
      className={`${className} inline-block animate-spin rounded-full border-2 border-white/40 border-t-white`}
      aria-hidden="true"
    />
  );
}
