import { useEffect, useRef, useState } from 'react';
import { KeyRound, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/auth-context';

// Avatar clicável na topbar que abre um menu com dados do usuário e ações de conta.
// Estruturado para receber novas ações no futuro (ex.: trocar senha, preferências).
export function UserMenu() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const name = user?.name ?? 'Usuário';
  const initial = name[0]?.toUpperCase() ?? 'U';
  const roleLabel = user?.role ? t(`roles.${user.role}`) : '';

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={name}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-light)] text-[0.875rem] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
      >
        {initial}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-40 w-64 overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-dropdown)]"
        >
          <div className="flex flex-col items-center gap-2 px-5 py-5 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-[10px] bg-[var(--surface-light)] text-base font-semibold text-[var(--text-secondary)]">
              {initial}
            </div>
            <div>
              <p className="text-[0.95rem] font-semibold text-[var(--text-primary)]">{name}</p>
              {roleLabel && (
                <p className="text-[0.8125rem] text-[var(--text-muted)]">{roleLabel}</p>
              )}
            </div>
          </div>

          <div className="border-t border-[var(--border)]">
            <button
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-2 px-5 py-3 text-[0.875rem] font-medium text-[var(--accent)] hover:bg-[var(--surface-light)]"
            >
              <KeyRound className="h-4 w-4" />
              {t('nav.changePassword')}
            </button>
          </div>

          <div className="border-t border-[var(--border)]">
            <button
              role="menuitem"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="flex w-full items-center justify-center gap-2 px-5 py-3 text-[0.875rem] font-medium text-[var(--error)] hover:bg-[var(--surface-light)]"
            >
              <LogOut className="h-4 w-4" />
              {t('nav.logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
