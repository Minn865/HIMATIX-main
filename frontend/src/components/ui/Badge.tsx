import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from '../Icon';

type BadgeVariant = 'brand' | 'coral' | 'sunny' | 'mint' | 'sky' | 'bubblegum' | 'neutral';

const badgeVariants: Record<BadgeVariant, string> = {
  brand: 'bg-brand-soft text-brand-dark',
  coral: 'bg-coral-soft text-[#d94848]',
  sunny: 'bg-sunny-soft text-[#a87a00]',
  mint: 'bg-mint-soft text-[#0f8a52]',
  sky: 'bg-sky-soft text-[#1d73c4]',
  bubblegum: 'bg-bubblegum-soft text-[#b9535b]',
  neutral: 'bg-ink/5 text-ink-soft',
};

export function Badge({
  children,
  variant = 'neutral',
  className,
  icon,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
  icon?: IconName;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
        badgeVariants[variant],
        className,
      )}
    >
      {icon ? <Icon name={icon} className="h-3.5 w-3.5" /> : null}
      {children}
    </span>
  );
}
