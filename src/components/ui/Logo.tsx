import { cn } from '@/lib/utils';
import alQudsLogo from './Al-Quds Market Grocery Logo.png';

interface LogoProps {
  className?: string;
  /** Size preset for the logo container */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Surface variant: 'default' blends seamlessly on light backgrounds; 'badge' wraps in a crisp white pill for dark backgrounds */
  variant?: 'default' | 'badge';
  /** Show optional wordmark text alongside the logo */
  showText?: boolean;
  /** Override text color */
  textClassName?: string;
}

const sizes = {
  sm: 'h-9 w-12',
  md: 'h-14 w-[74px] sm:h-16 sm:w-[86px]',
  lg: 'h-20 w-[106px]',
  xl: 'h-24 w-32 sm:h-28 sm:w-36',
};

const textSizes = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
  xl: 'text-2xl',
};

/**
 * Al Quds Market brand logo.
 * Uses the official `Al-Quds Market Grocery Logo.png` lockup with tight framing.
 */
export default function Logo({
  className,
  size = 'md',
  variant = 'default',
  showText = false,
  textClassName,
}: LogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'relative flex shrink-0 items-center justify-center overflow-hidden',
          variant === 'badge' &&
            'rounded-xl bg-white px-1.5 py-1 shadow-sm ring-1 ring-black/5',
          sizes[size]
        )}
      >
        <img
          src={alQudsLogo}
          alt="القدس ماركت | Al-Quds Market"
          className={cn(
            'h-full w-full object-contain scale-[1.18] -translate-y-[1%] select-none',
            variant === 'default' && 'mix-blend-multiply'
          )}
        />
      </div>

      {/* Optional Wordmark */}
      {showText && (
        <span
          className={cn(
            'font-bold leading-none text-brand-700',
            textSizes[size],
            textClassName
          )}
        >
          القدس ماركت
        </span>
      )}
    </div>
  );
}
