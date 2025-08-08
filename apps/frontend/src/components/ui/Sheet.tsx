import { ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  position?: 'left' | 'right' | 'bottom';
  size?: 'sm' | 'md' | 'lg' | 'full';
}

export function Sheet({
  isOpen,
  onClose,
  title,
  children,
  position = 'bottom',
  size = 'md',
}: SheetProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const positionClasses = {
    left: {
      container: 'left-0 top-0 h-full',
      animation: 'animate-slide-right',
      size: {
        sm: 'w-64',
        md: 'w-80',
        lg: 'w-96',
        full: 'w-full sm:w-1/2',
      },
    },
    right: {
      container: 'right-0 top-0 h-full',
      animation: 'animate-slide-left',
      size: {
        sm: 'w-64',
        md: 'w-80',
        lg: 'w-96',
        full: 'w-full sm:w-1/2',
      },
    },
    bottom: {
      container: 'bottom-0 left-0 right-0',
      animation: 'animate-slide-up',
      size: {
        sm: 'h-1/3',
        md: 'h-1/2',
        lg: 'h-2/3',
        full: 'h-[90vh]',
      },
    },
  };

  const config = positionClasses[position];

  return createPortal(
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 animate-fade-in"
        onClick={onClose}
      />
      
      {/* Sheet Content */}
      <div
        className={`absolute ${config.container} ${config.size[size]} bg-white dark:bg-gray-800 shadow-xl ${config.animation} ${
          position === 'bottom' ? 'rounded-t-2xl' : ''
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          {position === 'bottom' && (
            <div className="w-12 h-1 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-2" />
          )}
          <div className="flex items-center justify-between w-full">
            {title && (
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {title}
              </h2>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ml-auto"
            >
              <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        {/* Body */}
        <div className="px-6 py-4 overflow-y-auto h-[calc(100%-5rem)]">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}