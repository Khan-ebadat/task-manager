import { useMemo, useState } from 'react';
import { Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

const pageMeta = (pathname, status) => {
  if (pathname === '/') {
    return { title: 'Dashboard', subtitle: 'Overview of your tasks and progress', showSearch: false };
  }
  if (pathname === '/tasks') {
    const titles = {
      Pending: 'Pending Tasks',
      'In Progress': 'In Progress Tasks',
      Completed: 'Completed Tasks',
    };
    return {
      title: titles[status] || 'All Tasks',
      subtitle: 'Manage, track, and organize your work',
      showSearch: true,
    };
  }
  if (pathname.startsWith('/tasks/')) {
    return { title: 'Task Details', subtitle: 'View and manage task information', showSearch: false };
  }
  return { title: 'TaskFlow', subtitle: '', showSearch: false };
};

export function Layout({ user, onLogout, onAddTask, searchValue, onSearchChange }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const currentStatus = location.pathname === '/tasks' ? searchParams.get('status') || '' : '';

  const meta = useMemo(() => pageMeta(location.pathname, currentStatus), [location.pathname, currentStatus]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        currentStatus={currentStatus}
        user={user}
        onLogout={onLogout}
      />

      <div className="lg:pl-64">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setMobileOpen(true)}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          onAddTask={onAddTask}
          showSearch={meta.showSearch}
          user={user}
          onLogout={onLogout}
        />

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
