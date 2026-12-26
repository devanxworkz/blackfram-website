import { Link } from 'react-router-dom';
import { cx } from './ui';

export function BrandLogo({
  variant = 'logo',
  heightClass = 'h-7',
  className,
}: {
  variant?: 'logo' | 'mark';
  heightClass?: string;
  className?: string;
}) {
  const lightSrc = variant === 'mark' ? '/brand/blackfram-mark.svg' : '/brand/blackfram-logo.svg';
  const darkSrc =
    variant === 'mark' ? '/brand/blackfram-mark-on-dark.svg' : '/brand/blackfram-logo-on-dark.svg';

  return (
    <>
      <img
        src={lightSrc}
        alt="Blackfram"
        className={cx(heightClass, 'w-auto shrink-0 dark:hidden', className)}
      />
      <img
        src={darkSrc}
        alt="Blackfram"
        className={cx('hidden', heightClass, 'w-auto shrink-0 dark:block', className)}
      />
    </>
  );
}

/**
 * The single brand lockup used by marketing, auth and the app shell.
 */
export function Brand({
  to = '/',
  size = 'md',
  variant = 'logo',
  className,
}: {
  to?: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'ink' | 'accent';
  variant?: 'logo' | 'mark';
  className?: string;
}) {
  const heightClass = size === 'sm' ? 'h-6' : size === 'lg' ? 'h-9' : 'h-7';
  return (
    <Link
      to={to}
      aria-label="Blackfram home"
      className={cx('inline-flex items-center shrink-0', className)}
    >
      <BrandLogo variant={variant} heightClass={heightClass} />
    </Link>
  );
}
