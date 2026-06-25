import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/auth-context';

const inputCls =
  'w-full rounded-[8px] border border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2 text-[0.875rem] text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20';

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch {
      toast.error('Credenciais inválidas');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-[8px] border border-[var(--glass-border)] bg-[var(--surface)] p-8 shadow-[var(--shadow-lg)]">
        <h1 className="mb-1 text-[1.5rem] font-semibold text-[var(--text-primary)]">{t('auth.loginTitle')}</h1>
        <div className="mb-6 h-[3px] w-10 rounded-full bg-[var(--accent)]" />
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-[0.875rem] text-[var(--text-secondary)]">{t('auth.email')}</label>
            <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-[0.875rem] text-[var(--text-secondary)]">{t('auth.password')}</label>
            <input
              className={inputCls}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[6px] bg-[var(--accent)] px-4 py-2 text-[0.875rem] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[var(--accent-hover)] hover:shadow-md disabled:opacity-50"
          >
            {t('auth.login')}
          </button>
        </form>
      </div>
    </div>
  );
}
