import { cn } from '@/lib/cn';
import { initials } from '@/lib/format';

const gradients = [
  'linear-gradient(135deg,#7656F6,#4CA9FF)',
  'linear-gradient(135deg,#FF6B6B,#FFCA45)',
  'linear-gradient(135deg,#4CA9FF,#42FCA6)',
  'linear-gradient(135deg,#F8B3B5,#7656F6)',
  'linear-gradient(135deg,#FFCA45,#FF6B6B)',
];

function hash(value: string): number {
  return Array.from(value).reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const gradient = gradients[hash(name) % gradients.length] ?? gradients[0];
  const sizeClass =
    size === 'sm' ? 'h-9 w-9 text-xs' : size === 'lg' ? 'h-14 w-14 text-lg' : 'h-11 w-11 text-sm';

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold text-white',
        sizeClass,
        className,
      )}
      style={{ backgroundImage: gradient }}
      aria-hidden="true"
    >
      {initials(name) || 'H'}
    </span>
  );
}
