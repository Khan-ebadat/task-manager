import { CheckSquare, ListChecks, ShieldCheck, Sparkles } from 'lucide-react';

const highlights = [
  {
    icon: ListChecks,
    title: 'One workspace per account',
    description: 'Your tasks are private to you and stay in sync across sessions.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    description: 'Passwords are hashed and every request is protected with a session token.',
  },
  {
    icon: Sparkles,
    title: 'Focused and simple',
    description: 'Track priorities, deadlines, and progress without the clutter.',
  },
];

export function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-12 lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25">
            <CheckSquare className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight text-white">TaskFlow</p>
            <p className="text-[11px] font-medium uppercase tracking-wider text-indigo-200">Work organized</p>
          </div>
        </div>

        <div className="relative">
          <h2 className="max-w-md text-3xl font-bold leading-tight tracking-tight text-white">
            Keep every task, deadline, and priority in one calm place.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-indigo-100">
            Sign in to pick up where you left off, or create an account to start your own private workspace.
          </p>

          <ul className="mt-10 space-y-5">
            {highlights.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-3">
                <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-white/20">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-sm text-indigo-200">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-indigo-200">© {new Date().getFullYear()} TaskFlow. All rights reserved.</p>
      </div>

      {/* Form panel */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8 lg:min-h-0">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <CheckSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">TaskFlow</p>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Work organized</p>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
