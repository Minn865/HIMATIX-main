import { Link, type LinkProps } from 'react-router-dom';
import type { ReactNode } from 'react';
import { buttonClasses } from './Button';

interface LinkButtonProps extends LinkProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'sunny';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
