import { useState, useRef, useEffect } from 'react';
import { AvatarBubble } from '../ui/AvatarBubble';

export interface ChatMessage {
  id: string;
  userId: string;
  nickname: string;
  content: string;
  type: 'user' | 'system' | 'game_event';
  timestamp: Date;
  avatarColor?: string;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  currentUserId?: string;
  placeholder?: string;
  showCommands?: boolean;
}

export function ChatPanel({
  messages,
  onSendMessage,
  currentUserId,
  placeholder = '메시지를 입력하세요...',
  showCommands = false,
}: ChatPanelProps) {
  const [inputValue, setInputValue] = useState('');
  const [showCommandHint, setShowCommandHint] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = [
    { cmd: '/vote', description: '투표 시작' },
    { cmd: '/report', description: '시체 신고' },
    { cmd: '/skip', description: '투표 스킵' },
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (showCommands && inputValue.startsWith('/')) {
      setShowCommandHint(true);
    } else {
      setShowCommandHint(false);
    }
  }, [inputValue, showCommands]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const formatTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const getMessageStyle = (type: ChatMessage['type']) => {
    switch (type) {
      case 'system':
        return 'text-center text-gray-500 dark:text-gray-400 italic';
      case 'game_event':
        return 'text-center text-primary-600 dark:text-primary-400 font-semibold';
      default:
        return '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-lg shadow-lg">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">채팅</h3>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message) => (
          <div key={message.id}>
            {message.type === 'user' ? (
              <div
                className={`flex items-start space-x-3 ${
                  message.userId === currentUserId ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                <div className="flex-shrink-0">
                  <AvatarBubble
                    nickname={message.nickname}
                    avatarColor={message.avatarColor}
                    size="sm"
                  />
                </div>
                <div
                  className={`flex flex-col ${
                    message.userId === currentUserId ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {formatTime(new Date(message.timestamp))}
                    </span>
                  </div>
                  <div
                    className={`px-3 py-2 rounded-lg max-w-xs break-words ${
                      message.userId === currentUserId
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`py-2 ${getMessageStyle(message.type)}`}>
                <span className="text-xs">{formatTime(new Date(message.timestamp))}</span>
                <p>{message.content}</p>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Command Hints */}
      {showCommandHint && (
        <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="space-y-1">
            {commands
              .filter((cmd) => cmd.cmd.startsWith(inputValue))
              .map((cmd) => (
                <button
                  key={cmd.cmd}
                  onClick={() => {
                    setInputValue(cmd.cmd + ' ');
                    inputRef.current?.focus();
                  }}
                  className="flex items-center space-x-2 w-full text-left px-2 py-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                >
                  <code className="text-sm font-mono text-primary-600 dark:text-primary-400">
                    {cmd.cmd}
                  </code>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {cmd.description}
                  </span>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex space-x-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={placeholder}
            className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="px-4 py-2 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white rounded-lg transition-colors disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
