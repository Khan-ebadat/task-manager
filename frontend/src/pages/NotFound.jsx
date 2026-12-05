import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <FileQuestion className="h-8 w-8" />
        </div>
        <p className="mt-6 text-sm font-semibold text-indigo-600">404</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500">The page you’re looking for doesn’t exist or has been moved.</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link to="/" className="btn-primary">Go to Dashboard</Link>
          <Link to="/tasks" className="btn-secondary">View Tasks</Link>
        </div>
      </div>
    </div>
  );
}
