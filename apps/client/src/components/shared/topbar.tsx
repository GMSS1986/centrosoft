import { MessageSquare, Bell } from 'lucide-react';
import { Logo } from './logo';
import { UserMenu } from './user-menu';

function IconBadge({ icon: Icon, count }: { icon: typeof Bell; count: number }) {
  return (
    <button className="relative text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
      <Icon className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--error)] px-1 text-[0.625rem] font-semibold text-white">
          {count}
        </span>
      )}
    </button>
  );
}

// Barra superior branca: notificações, "powered by" e menu do usuário.
export function Topbar() {
  return (
    <header
      className="flex items-center justify-end gap-5 border-b border-[var(--border)] bg-[var(--surface)] px-6"
      style={{ height: 'var(--header-height)' }}
    >
      <IconBadge icon={MessageSquare} count={4} />
      <IconBadge icon={Bell} count={20} />

      <div className="flex items-center gap-2 text-[0.8125rem] text-[var(--text-muted)]">
        Powered by
        <Logo className="h-[18px] w-auto text-[var(--text-primary)]" />
      </div>

      <UserMenu />
    </header>
  );
}
