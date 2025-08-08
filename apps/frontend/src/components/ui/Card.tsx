import { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: 'default' | 'bordered' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function Card({
  title,
  subtitle,
  children,
  footer,
  variant = 'default',
  padding = 'md',
  className = '',
}: CardProps) {
  const variantClasses = {
    default: 'bg-white dark:bg-gray-800',
    bordered: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700',
    elevated: 'bg-white dark:bg-gray-800 shadow-lg',
  };

  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <div className={`rounded-lg ${variantClasses[variant]} ${className}`}>
      {(title || subtitle) && (
        <div className={`${padding !== 'none' ? paddingClasses[padding] : 'px-4 pt-4'} ${footer ? 'border-b border-gray-200 dark:border-gray-700' : ''}`}>
          {title && (
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {subtitle}
            </p>
          )}
        </div>
      )}
      
      <div className={paddingClasses[padding]}>
        {children}
      </div>
      
      {footer && (
        <div className={`${padding !== 'none' ? paddingClasses[padding] : 'px-4 pb-4'} border-t border-gray-200 dark:border-gray-700`}>
          {footer}
        </div>
      )}
    </div>
  );
}

interface CardListProps {
  children: ReactNode;
  gap?: 'sm' | 'md' | 'lg';
}

export function CardList({ children, gap = 'md' }: CardListProps) {
  const gapClasses = {
    sm: 'space-y-2',
    md: 'space-y-4',
    lg: 'space-y-6',
  };

  return <div className={gapClasses[gap]}>{children}</div>;
}