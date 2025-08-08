import { ReactNode } from 'react';

interface AvatarBubbleProps {
  nickname: string;
  message?: string;
  avatarColor?: string;
  isAlive?: boolean;
  role?: 'citizen' | 'impostor';
  showBubble?: boolean;
  isReady?: boolean;
  isHost?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function AvatarBubble({
  nickname,
  message,
  avatarColor = 'bg-primary-500',
  isAlive = true,
  role,
  showBubble = false,
  isReady = false,
  isHost = false,
  size = 'md',
}: AvatarBubbleProps) {
  const sizeClasses = {
    sm: {
      avatar: 'w-10 h-10',
      font: 'text-xs',
      badge: 'text-xs px-1.5 py-0.5',
    },
    md: {
      avatar: 'w-12 h-12',
      font: 'text-sm',
      badge: 'text-xs px-2 py-0.5',
    },
    lg: {
      avatar: 'w-16 h-16',
      font: 'text-base',
      badge: 'text-sm px-2 py-1',
    },
  };

  const sizes = sizeClasses[size];

  const getRoleColor = () => {
    if (!isAlive) return 'bg-gray-400';
    if (role === 'impostor') return 'bg-impostor-500';
    if (role === 'citizen') return 'bg-citizen-500';
    return avatarColor;
  };

  return (
    <div className="relative inline-block">
      {/* Chat Bubble */}
      {showBubble && message && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg px-3 py-2 max-w-[200px] relative">
            <p className="text-sm text-gray-800 dark:text-gray-200 break-words">{message}</p>
            {/* Bubble tail */}
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
              <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white dark:border-t-gray-800" />
            </div>
          </div>
        </div>
      )}

      {/* Avatar Container */}
      <div className="relative">
        {/* Avatar */}
        <div
          className={`${sizes.avatar} ${getRoleColor()} rounded-full flex items-center justify-center text-white font-semibold ${sizes.font} ${
            !isAlive ? 'opacity-50' : ''
          } transition-all`}
        >
          {nickname.slice(0, 2).toUpperCase()}

          {/* Dead overlay */}
          {!isAlive && (
            <div className="absolute inset-0 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
          )}
        </div>

        {/* Status Badges */}
        <div className="absolute -top-1 -right-1 flex gap-1">
          {isHost && (
            <span className="bg-yellow-500 text-white rounded-full p-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </span>
          )}
          {isReady && (
            <span className="bg-green-500 text-white rounded-full p-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </span>
          )}
        </div>
      </div>

      {/* Nickname */}
      <p
        className={`text-center mt-1 ${sizes.font} text-gray-700 dark:text-gray-300 truncate max-w-[80px]`}
      >
        {nickname}
      </p>
    </div>
  );
}
