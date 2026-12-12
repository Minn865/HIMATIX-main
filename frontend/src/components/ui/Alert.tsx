import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from '../Icon';

type AlertVariant = 'info' | 'success' | 'error' | 'warning';

const styles: Record<AlertVariant, { wrapper: string; icon: IconName }> = {
  info: { wrapper: 'border-sky/30 bg-sky-soft text-[#155a96]', icon: 'alert' },
  success: { wrapper: 'border-mint/40 bg-mint-soft text-[#0b6b40]', icon: 'check' },
  error: { wrapper: 'border-coral/30 bg-coral-soft text-[#a83232]', icon: 'alert' },
  warning: { wrapper: 'border-sunny/50 bg-sunny-soft text-[#8a6400]', icon: 'alert' },
};

export function Alert({
  variant = 'info',
  title,
  children,
  className,
}: {
  variant?: AlertVariant;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  const style = styles[variant];
  return (
    <div
      className={cn('flex gap-3 rounded-2xl border px-4 py-3 text-sm', style.wrapper, className)}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <Icon name={style.icon} className="mt-0.5 h-4.5 w-4.5 shrink-0" />
      <div className="space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className="leading-relaxed">{children}</div> : null}
      </div>
    </div>
  );
}
