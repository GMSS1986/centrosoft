import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, ListChecks, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/auth-context';

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, key: 'nav.dashboard' },
  { to: '/tasks', icon: ListChecks, key: 'nav.tasks' },
];

export function DashboardLayout() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen">
      <aside
        className="flex flex-col border-r border-[var(--border)] bg-[var(--sidebar-bg)]"
        style={{ width: 'var(--sidebar-width)' }}
      >
        <div className="flex items-center px-5" style={{ height: 'var(--header-height)' }}>
          <span className="text-[1.125rem] font-semibold text-[var(--text-primary)]">Novo Projeto</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {nav.map(({ to, icon: Icon, key }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[6px] px-3 py-2 text-[0.875rem] transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-light)] font-medium text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-light)] hover:text-[var(--text-primary)]'
                }`
              }
            >
              <Icon className="h-4 w-4" /> {t(key)}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-[var(--border)] p-3">
          <div className="mb-2 px-3 text-[0.75rem] text-[var(--text-muted)]">{user?.email}</div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-[6px] px-3 py-2 text-[0.875rem] text-[var(--text-secondary)] hover:bg-[var(--surface-light)] hover:text-[var(--text-primary)]"
          >
            <LogOut className="h-4 w-4" /> {t('nav.logout')}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
