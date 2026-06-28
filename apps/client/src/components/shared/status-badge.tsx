interface StatusBadgeProps {
  active: boolean;
  activeLabel: string;
  inactiveLabel: string;
}

// Pílula de status: verde (ativo) / cinza (inativo).
export function StatusBadge({ active, activeLabel, inactiveLabel }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.75rem] font-medium ${
        active
          ? 'bg-[color-mix(in_srgb,var(--success)_14%,transparent)] text-[var(--success)]'
          : 'bg-[var(--surface-light)] text-[var(--text-muted)]'
      }`}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}
