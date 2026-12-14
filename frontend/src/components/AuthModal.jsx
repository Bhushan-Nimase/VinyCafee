import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { motion } from 'motion/react';

const INPUT =
  'h-11 w-full rounded-xl border border-line bg-canvas/60 px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-accent/70 focus:bg-canvas focus:outline-none';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export function AuthModal({ open, onClose, onSignIn, onSignUp }) {
  const [mode, setMode] = useState('signin');
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setSubmitError('');
  };

  const validate = () => {
    const next = {};
    if (mode === 'signup' && form.fullName.trim().length < 2) next.fullName = 'Please enter your name.';
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (mode === 'signup' && form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (mode === 'signin' && !form.password) next.password = 'Enter your password.';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate();
    setErrors(fieldErrors);
    setSubmitError('');
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (mode === 'signup') await onSignUp(form.fullName, form.email, form.password);
      else await onSignIn(form.email, form.password);
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-canvas-deep/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[1.75rem] border border-ink/10 bg-surface shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(70%_100%_at_50%_0%,rgba(255, 93, 126,0.18),transparent_75%)]"
        />

        <div className="relative p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[9px] tracking-[0.24em] text-accent uppercase">
                {mode === 'signin' ? 'Welcome back' : 'Join the house'}
              </p>
              <h2 id="auth-modal-title" className="mt-2 font-display text-3xl font-medium text-ink">
                {mode === 'signin' ? 'Sign in' : 'Create account'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-canvas/60 text-ink transition-colors hover:bg-elevated cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            {mode === 'signin'
              ? 'Sign in to place orders and follow your order history.'
              : 'Create an account to order ahead and reorder your favourites in one tap.'}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-line bg-canvas/60 p-1">
            {[
              ['signin', 'Sign in'],
              ['signup', 'Create account'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => switchMode(value)}
                className={`rounded-full px-3 py-2 text-xs transition-colors cursor-pointer ${
                  mode === value
                    ? 'bg-accent font-semibold text-canvas-deep'
                    : 'font-medium text-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-name" className="block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Aarav Deshpande"
                  className={INPUT}
                />
                {errors.fullName && <p className="text-xs text-accent">{errors.fullName}</p>}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="aarav@example.com"
                className={INPUT}
              />
              {errors.email && <p className="text-xs text-accent">{errors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                className={INPUT}
              />
              {errors.password && <p className="text-xs text-accent">{errors.password}</p>}
            </div>

            {submitError && (
              <p role="alert" className="rounded-xl border border-accent/40 bg-elevated px-3.5 py-2.5 text-xs text-accent">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="shadow-glow mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-3.5 text-sm font-semibold text-canvas-deep transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === 'signin' ? 'Sign in' : 'Create account'}</span>
            </button>
          </form>

          <p className="mt-4 text-center font-mono text-[9px] tracking-[0.14em] text-muted/60 uppercase">
            Orders · reorder · live status
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
