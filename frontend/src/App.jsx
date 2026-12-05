import { useCallback, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import TaskDetails from './pages/TaskDetails';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import { Modal } from './components/common/Modal';
import { TaskForm } from './components/tasks/TaskForm';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { Toast } from './components/common/Toast';
import { createTask, updateTask, deleteTask } from './services/taskService';
import { AppContext } from './utils/AppContext';
import { useAuth } from './utils/AuthContext';

export default function App() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchValue, setSearchValue] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('create'); // 'create' | 'edit'
  const [activeTask, setActiveTask] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleteRedirectTo, setDeleteRedirectTo] = useState(null);

  const [toast, setToast] = useState(null);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const showToast = useCallback((payload) => {
    setToast({ id: Date.now(), ...payload });
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const openCreate = useCallback(() => {
    setFormMode('create');
    setActiveTask(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((task) => {
    setFormMode('edit');
    setActiveTask(task);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    if (formLoading) return;
    setFormOpen(false);
    setActiveTask(null);
  }, [formLoading]);

  const handleSubmit = async (values) => {
    setFormLoading(true);
    try {
      if (formMode === 'edit' && activeTask) {
        await updateTask(activeTask._id, values);
        showToast({ type: 'success', title: 'Task updated', message: 'Your changes have been saved.' });
      } else {
        await createTask(values);
        showToast({ type: 'success', title: 'Task created', message: 'Your new task has been added.' });
      }
      setFormOpen(false);
      setActiveTask(null);
      triggerRefresh();
    } catch (err) {
      const detail = Array.isArray(err.details) ? ` ${err.details.join(' ')}` : '';
      showToast({ type: 'error', title: 'Could not save task', message: `${err.message || 'Something went wrong.'}${detail}` });
    } finally {
      setFormLoading(false);
    }
  };

  const openDelete = useCallback((task, options = {}) => {
    setTaskToDelete(task);
    setDeleteRedirectTo(options.redirectTo || null);
    setDeleteOpen(true);
  }, []);

  const closeDelete = useCallback(() => {
    if (deleteLoading) return;
    setDeleteOpen(false);
    setTaskToDelete(null);
    setDeleteRedirectTo(null);
  }, [deleteLoading]);

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleteLoading(true);
    try {
      await deleteTask(taskToDelete._id);
      showToast({ type: 'success', title: 'Task deleted', message: 'The task was removed successfully.' });
      setDeleteOpen(false);
      const redirect = deleteRedirectTo;
      setTaskToDelete(null);
      setDeleteRedirectTo(null);
      triggerRefresh();
      if (redirect) navigate(redirect);
    } catch (err) {
      showToast({ type: 'error', title: 'Could not delete task', message: err.message || 'Something went wrong.' });
    } finally {
      setDeleteLoading(false);
    }
  };

  const requestLogout = useCallback(() => {
    setLogoutOpen(true);
  }, []);

  const closeLogout = useCallback(() => {
    setLogoutOpen(false);
  }, []);

  const handleConfirmLogout = useCallback(() => {
    setLogoutOpen(false);
    logout();
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  const contextValue = {
    searchValue,
    setSearchValue,
    onAddTask: openCreate,
    onEditTask: openEdit,
    onDeleteTask: openDelete,
    refreshKey,
    triggerRefresh,
    showToast,
  };

  return (
    <AppContext.Provider value={contextValue}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <Layout
                user={user}
                onLogout={requestLogout}
                onAddTask={openCreate}
                searchValue={searchValue}
                onSearchChange={setSearchValue}
              />
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/tasks/:id" element={<TaskDetails />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={formMode === 'edit' ? 'Edit Task' : 'Create New Task'}
        maxWidth="max-w-2xl"
      >
        <TaskForm
          initialValues={formMode === 'edit' ? activeTask : null}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          submitLabel={formMode === 'edit' ? 'Save Changes' : 'Create Task'}
          loading={formLoading}
        />
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={closeDelete}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Delete task"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}"? This will permanently remove the task.`
            : 'Are you sure you want to delete this task?'
        }
      />

      <ConfirmDialog
        open={logoutOpen}
        onClose={closeLogout}
        onConfirm={handleConfirmLogout}
        title="Log out"
        message="Are you sure you want to log out of TaskFlow?"
        details="You will need to sign in again to access your tasks."
        confirmLabel="Yes, log out"
        icon={LogOut}
        iconClassName="bg-indigo-50 text-indigo-600"
        confirmClassName="btn-primary"
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AppContext.Provider>
  );
}
