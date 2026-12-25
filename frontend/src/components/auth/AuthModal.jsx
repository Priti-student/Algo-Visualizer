import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Mail, User, X } from 'lucide-react';
import { authApi, setAuthToken } from '../../services/api';
import { ClayButton, ClayCard, ClayInput, ClayPanel } from '../ui';

export function AuthModal({ open, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await authApi.login({ email, password })
          : await authApi.register({ email, password, fullName });
      setAuthToken(res.token);
      if (onAuthSuccess) onAuthSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="relative z-10 w-full max-w-md"
          >
            <ClayCard elevated className="flex flex-col gap-5 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-clay-text">
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </h3>
                  <p className="text-xs text-clay-subtle">
                    Sync personal projects, tests &amp; execution history
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close auth modal"
                  className="clay-inset flex h-8 w-8 items-center justify-center rounded-full text-clay-muted hover:text-clay-text"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ClayPanel className="grid grid-cols-2 gap-1 p-1 rounded-full">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`rounded-full py-1.5 text-xs font-semibold transition-all ${
                    mode === 'login' ? 'clay-button-accent' : 'text-clay-muted'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`rounded-full py-1.5 text-xs font-semibold transition-all ${
                    mode === 'register' ? 'clay-button-accent' : 'text-clay-muted'
                  }`}
                >
                  Register
                </button>
              </ClayPanel>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                {mode === 'register' && (
                  <ClayInput
                    id="auth-name"
                    label="Full Name"
                    icon={User}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Mercer"
                    required
                  />
                )}
                <ClayInput
                  id="auth-email"
                  label="Email Address"
                  type="email"
                  icon={Mail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
                <ClayInput
                  id="auth-password"
                  label="Password"
                  type="password"
                  icon={Lock}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  minLength={6}
                  required
                />

                {error && (
                  <p className="text-xs text-clay-rose">{error}</p>
                )}

                <ClayButton
                  type="submit"
                  variant="accent"
                  size="md"
                  disabled={loading}
                  className="mt-1 w-full"
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In to Workspace'
                      : 'Create Workspace Account'}
                </ClayButton>
              </form>
            </ClayCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
