import { ReactNode, useState } from 'react';

interface FABAction {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  color?: string;
  disabled?: boolean;
}

interface FABProps {
  actions?: FABAction[];
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  mainIcon?: ReactNode;
  mainLabel?: string;
  onClick?: () => void;
  expandable?: boolean;
}

export function FAB({
  actions = [],
  position = 'bottom-right',
  mainIcon,
  mainLabel,
  onClick,
  expandable = true,
}: FABProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-20 right-6',
    'top-left': 'top-20 left-6',
  };

  const handleMainClick = () => {
    if (expandable && actions.length > 0) {
      setIsExpanded(!isExpanded);
    }
    if (onClick) {
      onClick();
    }
  };

  const defaultMainIcon = (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  );

  return (
    <div className={`fixed ${positionClasses[position]} z-40`}>
      {/* Expanded Actions */}
      {isExpanded && (
        <div className="absolute bottom-16 right-0 space-y-3 mb-3">
          {actions.map((action, index) => (
            <div
              key={action.id}
              className="flex items-center justify-end space-x-2 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {action.label && (
                <span className={`${
                  action.disabled ? 'bg-gray-600' : 'bg-gray-800'
                } text-white text-sm px-3 py-1 rounded-lg whitespace-nowrap`}>
                  {action.label}
                </span>
              )}
              <button
                onClick={() => {
                  if (!action.disabled) {
                    action.onClick();
                    setIsExpanded(false);
                  }
                }}
                disabled={action.disabled}
                className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all ${
                  action.disabled 
                    ? 'bg-gray-400 cursor-not-allowed opacity-50'
                    : `hover:scale-110 ${action.color || 'bg-gray-600 hover:bg-gray-700 text-white'}`
                }`}
              >
                {action.icon}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main FAB Button */}
      <button
        onClick={handleMainClick}
        className={`relative w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 ${
          isExpanded 
            ? 'bg-gray-700 text-white rotate-45' 
            : 'bg-primary-500 hover:bg-primary-600 text-white'
        }`}
      >
        {mainIcon || defaultMainIcon}
        {mainLabel && !isExpanded && (
          <span className="absolute -top-8 bg-gray-800 text-white text-sm px-2 py-1 rounded whitespace-nowrap">
            {mainLabel}
          </span>
        )}
      </button>

      {/* Backdrop for expanded state */}
      {isExpanded && (
        <div
          className="fixed inset-0 -z-10"
          onClick={() => setIsExpanded(false)}
        />
      )}
    </div>
  );
}