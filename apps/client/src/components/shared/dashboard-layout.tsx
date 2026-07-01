import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  ListChecks,
  BookOpen,
  GraduationCap,
  Briefcase,
  KanbanSquare,
  Settings,
  LogOut,
  PinOff,
  Pin,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/auth-context';
import { Topbar } from './topbar';
import { LogoSlot } from './logo';

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, key: 'nav.dashboard' },
  { to: '/sectors', icon: Building2, key: 'nav.organization' },
  { to: '/tasks', icon: ListChecks, key: 'nav.tasks' },
  { to: '/catalog', icon: BookOpen, key: 'nav.catalog' },
  { to: '/knowledge', icon: GraduationCap, key: 'nav.knowledge' },
  { to: '/commercial', icon: Briefcase, key: 'nav.commercial' },
  { to: '/crm', icon: KanbanSquare, key: 'nav.crm' },
];

const PIN_STORAGE_KEY = 'sidebar:pinned';

const railItem =
  'flex h-11 items-center gap-3 overflow-hidden rounded-[10px] px-[14px] transition-colors';

export function DashboardLayout() {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const [pinned, setPinned] = useState(
    () => localStorage.getItem(PIN_STORAGE_KEY) === 'true',
  );

  function togglePin() {
    setPinned((prev) => {
      const next = !prev;
      localStorage.setItem(PIN_STORAGE_KEY, String(next));
      return next;
    });
  }

  // Fixado: largura sempre expandida e rótulos visíveis. Solto: expande no hover.
  const railLabel = pinned
    ? 'whitespace-nowrap text-sm font-medium'
    : 'whitespace-nowrap text-sm font-medium opacity-0 transition-opacity duration-150 group-hover:opacity-100';

  return (
    <div className="flex min-h-screen">
      {/* Rail de ícones escuro — fixado empurra o conteúdo; solto expande no hover sobrepondo */}
      <div
        className="relative shrink-0 transition-[width] duration-200 ease-out"
        style={{ width: pinned ? 'var(--sidebar-width-expanded)' : 'var(--sidebar-width)' }}
      >
        <aside
          className={`group absolute inset-y-0 left-0 z-30 flex flex-col overflow-hidden border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] px-[14px] py-3 transition-[width] duration-200 ease-out ${
            pinned
              ? 'w-[var(--sidebar-width-expanded)]'
              : 'w-[var(--sidebar-width)] hover:w-[var(--sidebar-width-expanded)] hover:shadow-[var(--shadow-dropdown)]'
          }`}
        >
          <div className="mb-5 flex items-center px-[6px]">
            <LogoSlot className={railLabel} />
          </div>

          <nav className="flex flex-1 flex-col gap-1">
            {nav.map(({ to, icon: Icon, key }) => (
              <NavLink
                key={to}
                to={to}
                title={t(key)}
                className={({ isActive }) =>
                  `${railItem} ${
                    isActive
                      ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-icon-active)]'
                      : 'text-[var(--sidebar-icon)] hover:bg-[var(--sidebar-active-bg)] hover:text-[var(--sidebar-icon-hover)]'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className={railLabel}>{t(key)}</span>
              </NavLink>
            ))}
          </nav>

          <div className="flex flex-col gap-1">
            <button
              onClick={togglePin}
              title={pinned ? t('nav.unpin') : t('nav.pin')}
              aria-pressed={pinned}
              className={`${railItem} text-[var(--sidebar-icon)] hover:bg-[var(--sidebar-active-bg)] hover:text-[var(--sidebar-icon-hover)]`}
            >
              {pinned ? <PinOff className="h-5 w-5 shrink-0" /> : <Pin className="h-5 w-5 shrink-0" />}
              <span className={railLabel}>{pinned ? t('nav.unpin') : t('nav.pin')}</span>
            </button>
            <button
              title={t('nav.settings')}
              className={`${railItem} text-[var(--sidebar-icon)] hover:bg-[var(--sidebar-active-bg)] hover:text-[var(--sidebar-icon-hover)]`}
            >
              <Settings className="h-5 w-5 shrink-0" />
              <span className={railLabel}>{t('nav.settings')}</span>
            </button>
            <button
              onClick={logout}
              title={t('nav.logout')}
              className={`${railItem} text-[var(--sidebar-icon)] hover:bg-[var(--sidebar-active-bg)] hover:text-[var(--sidebar-icon-hover)]`}
            >
              <LogOut className="h-5 w-5 shrink-0" />
              <span className={railLabel}>{t('nav.logout')}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Coluna principal: topbar + conteúdo */}
      <div className="flex flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-auto bg-[var(--background)] px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
