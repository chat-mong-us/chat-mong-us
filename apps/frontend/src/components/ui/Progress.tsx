interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'citizen' | 'impostor' | 'gray';
  variant?: 'linear' | 'circular';
}

export function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  size = 'md',
  color = 'primary',
  variant = 'linear',
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizeClasses = {
    sm: {
      linear: 'h-1',
      circular: 'w-8 h-8',
      text: 'text-xs',
    },
    md: {
      linear: 'h-2',
      circular: 'w-12 h-12',
      text: 'text-sm',
    },
    lg: {
      linear: 'h-3',
      circular: 'w-16 h-16',
      text: 'text-base',
    },
  };

  const colorClasses = {
    primary: 'bg-primary-500',
    citizen: 'bg-citizen-500',
    impostor: 'bg-impostor-500',
    gray: 'bg-gray-500',
  };

  const sizes = sizeClasses[size];
  const bgColor = colorClasses[color];

  if (variant === 'circular') {
    const circumference = 2 * Math.PI * 18; // radius = 18
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative inline-flex items-center justify-center">
        <svg className={`${sizes.circular} transform -rotate-90`}>
          <circle
            cx="50%"
            cy="50%"
            r="18"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            className="text-gray-200 dark:text-gray-700"
          />
          <circle
            cx="50%"
            cy="50%"
            r="18"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`${bgColor.replace('bg-', 'text-')} transition-all duration-300`}
            strokeLinecap="round"
          />
        </svg>
        {showValue && (
          <span className={`absolute ${sizes.text} font-semibold text-gray-700 dark:text-gray-300`}>
            {Math.round(percentage)}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && (
            <span className={`${sizes.text} text-gray-600 dark:text-gray-400`}>
              {label}
            </span>
          )}
          {showValue && (
            <span className={`${sizes.text} font-medium text-gray-700 dark:text-gray-300`}>
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full ${sizes.linear} overflow-hidden`}>
        <div
          className={`${bgColor} ${sizes.linear} rounded-full transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
        >
          {/* Animated shimmer effect */}
          <div className="h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse-slow" />
        </div>
      </div>
    </div>
  );
}