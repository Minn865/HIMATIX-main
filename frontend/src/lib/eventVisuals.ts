import type { IconName } from '@/components/Icon';

export interface CategoryVisual {
  gradient: string;
  softClass: string;
  textClass: string;
  icon: IconName;
}

const visuals: Record<string, CategoryVisual> = {
  'konser-musik': {
    gradient: 'linear-gradient(135deg,#7656F6 0%,#B28DFF 55%,#FF6B6B 100%)',
    softClass: 'bg-brand-soft',
    textClass: 'text-brand',
    icon: 'music',
  },
  seminar: {
    gradient: 'linear-gradient(135deg,#4CA9FF 0%,#7656F6 100%)',
    softClass: 'bg-sky-soft',
    textClass: 'text-[#1d73c4]',
    icon: 'mic',
  },
  workshop: {
    gradient: 'linear-gradient(135deg,#FFCA45 0%,#FF6B6B 100%)',
    softClass: 'bg-sunny-soft',
    textClass: 'text-[#a87a00]',
    icon: 'tools',
  },
  festival: {
    gradient: 'linear-gradient(135deg,#42FCA6 0%,#4CA9FF 100%)',
    softClass: 'bg-mint-soft',
    textClass: 'text-[#0f8a52]',
    icon: 'sparkles',
  },
  olahraga: {
    gradient: 'linear-gradient(135deg,#FF6B6B 0%,#7656F6 100%)',
    softClass: 'bg-coral-soft',
    textClass: 'text-[#d94848]',
    icon: 'trophy',
  },
  komunitas: {
    gradient: 'linear-gradient(135deg,#F8B3B5 0%,#7656F6 100%)',
    softClass: 'bg-bubblegum-soft',
    textClass: 'text-[#b9535b]',
    icon: 'users',
  },
  pameran: {
    gradient: 'linear-gradient(135deg,#B28DFF 0%,#F8B3B5 100%)',
    softClass: 'bg-bubblegum-soft',
    textClass: 'text-[#b9535b]',
    icon: 'palette',
  },
  lainnya: {
    gradient: 'linear-gradient(135deg,#6B657D 0%,#4CA9FF 100%)',
    softClass: 'bg-ink/5',
    textClass: 'text-ink-soft',
    icon: 'dots',
  },
};

const fallback: CategoryVisual = {
  gradient: 'linear-gradient(135deg,#7656F6 0%,#4CA9FF 60%,#FF6B6B 100%)',
  softClass: 'bg-brand-soft',
  textClass: 'text-brand',
  icon: 'sparkles',
};

export function getCategoryVisual(slug?: string | null): CategoryVisual {
  return (slug && visuals[slug]) || fallback;
}
