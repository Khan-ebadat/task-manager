import { useEffect, useState } from 'react';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../../utils/constants';
import { toDateInputValue } from '../../utils/format';
import { InlineSpinner } from '../common/LoadingSpinner';

const emptyForm = {
  title: '',
  description: '',
  status: 'Pending',
  priority: 'Medium',
  dueDate: '',
};

const validate = (values) => {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Task title is required';
  else if (values.title.trim().length > 120) errors.title = 'Title cannot exceed 120 characters';

  if (values.description && values.description.length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters';
  }

  if (!values.status) errors.status = 'Status is required';
  else if (!STATUS_OPTIONS.includes(values.status)) errors.status = 'Invalid status';

  if (!values.priority) errors.priority = 'Priority is required';
  else if (!PRIORITY_OPTIONS.includes(values.priority)) errors.priority = 'Invalid priority';

  if (!values.dueDate) errors.dueDate = 'Due date is required';
  else {
    const d = new Date(values.dueDate);
    if (Number.isNaN(d.getTime())) errors.dueDate = 'Please enter a valid date';
  }

  return errors;
};

export function TaskForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save Task', loading = false }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (initialValues) {
      setValues({
        title: initialValues.title || '',
        description: initialValues.description || '',
        status: initialValues.status || 'Pending',
        priority: initialValues.priority || 'Medium',
        dueDate: toDateInputValue(initialValues.dueDate),
      });
    } else {
      setValues(emptyForm);
    }
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name]) {
      setErrors(validate(next));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors(validate(values));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched({ title: true, description: true, status: true, priority: true, dueDate: true });
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="title" className="label">
          Task Title <span className="text-red-500">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          className={`input-field ${touched.title && errors.title ? 'input-error' : ''}`}
          placeholder="e.g. Prepare project presentation"
          value={values.title}
          onChange={handleChange}
          onBlur={handleBlur}
          maxLength={140}
          autoFocus
        />
        {touched.title && errors.title && <p className="mt-1.5 text-sm text-red-600">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="description" className="label">
          Description <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          className={`input-field resize-y ${touched.description && errors.description ? 'input-error' : ''}`}
          placeholder="Add details about this task..."
          value={values.description}
          onChange={handleChange}
          onBlur={handleBlur}
          maxLength={2100}
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          {touched.description && errors.description ? (
            <p className="text-sm text-red-600">{errors.description}</p>
          ) : (
            <span />
          )}
          <p className="text-xs text-slate-400">{values.description.length}/2000</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="label">
            Status
          </label>
          <select
            id="status"
            name="status"
            className={`input-field ${touched.status && errors.status ? 'input-error' : ''}`}
            value={values.status}
            onChange={handleChange}
            onBlur={handleBlur}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {touched.status && errors.status && <p className="mt-1.5 text-sm text-red-600">{errors.status}</p>}
        </div>

        <div>
          <label htmlFor="priority" className="label">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            className={`input-field ${touched.priority && errors.priority ? 'input-error' : ''}`}
            value={values.priority}
            onChange={handleChange}
            onBlur={handleBlur}
          >
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {touched.priority && errors.priority && <p className="mt-1.5 text-sm text-red-600">{errors.priority}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="dueDate" className="label">
          Due Date <span className="text-red-500">*</span>
        </label>
        <input
          id="dueDate"
          name="dueDate"
          type="date"
          className={`input-field ${touched.dueDate && errors.dueDate ? 'input-error' : ''}`}
          value={values.dueDate}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {touched.dueDate && errors.dueDate && <p className="mt-1.5 text-sm text-red-600">{errors.dueDate}</p>}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading && <InlineSpinner />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
