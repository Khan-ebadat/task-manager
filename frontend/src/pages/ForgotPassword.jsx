import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail, Send } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { InlineSpinner } from '../components/common/LoadingSpinner';
import { forgotPassword } from '../services/authService';
import { useAuth } from '../utils/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const { user } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverDetails, setServerDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (user) return <Navigate to="/" replace />;

  const validate = (value) => {
    if (!value.trim()) return 'Email is required';
    if (!EMAIL_REGEX.test(value.trim())) return 'Enter a valid email address';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setServerDetails([]);

    const message = validate(email);
    setError(message);
    setTouched(true);
    if (message) return;

    setLoading(true);
    try {
      const res = await forgotPassword(email.trim());
      setResult(res);
    } catch (err) {
      setServerError(err.message || 'Could not process your request. Please try again.');
      setServerDetails(Array.isArray(err.details) ? err.details : []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Forgot your password?</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Enter the email for your account and we’ll send you a link to choose a new password.
        </p>
      </div>

      {result ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
            <p>{result.message}</p>
          </div>

          {result.data?.resetToken && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <p className="font-medium">Development mode</p>
              <p className="mt-1">
                Email delivery isn’t configured, so the reset link is shown here instead. It expires in 15
                minutes.
              </p>
              <Link
                to={`/reset-password/${result.data.resetToken}`}
                className="btn-primary mt-3 w-full justify-center"
              >
                Open reset link
              </Link>
            </div>
          )}

          <Link to="/login" className="btn-secondary w-full justify-center">
            <ArrowLeft className="h-4 w-4" />
            Back to login
          </Link>
        </div>
      ) : (
        <>
          {serverError && (
            <div className="mt-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500" />
              <div>
                <p className="font-medium">{serverError}</p>
                {serverDetails.length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-red-700">
                    {serverDetails.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={`input-field pl-9 ${touched && error ? 'input-error' : ''}`}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (touched) setError(validate(e.target.value));
                  }}
                  onBlur={() => {
                    setTouched(true);
                    setError(validate(email));
                  }}
                  autoFocus
                />
              </div>
              {touched && error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
            </div>

            <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
              {loading ? <InlineSpinner /> : <Send className="h-4 w-4" />}
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Remembered it?{' '}
            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-700">
              Back to login
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
