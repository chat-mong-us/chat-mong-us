import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useTheme } from '../providers/ThemeProvider';

interface IntroPageProps {
  onEnter: (nickname: string) => void;
}

export function IntroPage({ onEnter }: IntroPageProps) {
  const [nickname, setNickname] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { theme, toggleTheme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 유효성 검사
    if (nickname.trim().length < 2) {
      setError('닉네임은 2자 이상이어야 합니다.');
      return;
    }
    
    if (nickname.trim().length > 10) {
      setError('닉네임은 10자 이하여야 합니다.');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      // 약간의 딜레이를 주어 로딩 효과 표시
      await new Promise(resolve => setTimeout(resolve, 500));
      onEnter(nickname.trim());
    } catch (err) {
      setError('입장 중 오류가 발생했습니다. 다시 시도해주세요.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-gray-900 dark:via-gray-800 dark:to-primary-950 flex items-center justify-center px-4">
      {/* 다크모드 토글 버튼 */}
      <button
        onClick={toggleTheme}
        className="absolute top-6 right-6 p-3 rounded-lg hover:bg-white/10 transition-colors"
        aria-label="테마 변경"
      >
        {theme === 'light' ? (
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        ) : (
          <svg className="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        )}
      </button>

      <div className="w-full max-w-md">
        {/* 로고 영역 */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-block">
            <div className="flex items-center justify-center space-x-3 mb-4">
              {/* 게임 아이콘 */}
              <div className="relative">
                <div className="w-20 h-20 bg-primary-500 rounded-2xl flex items-center justify-center animate-float">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                {/* 임포스터 아이콘 */}
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-impostor-500 rounded-full flex items-center justify-center animate-pulse-slow">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-primary-400 dark:from-primary-400 dark:to-primary-200 bg-clip-text text-transparent">
              챗몽어스
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              누가 임포스터일까? 채팅으로 찾아내세요!
            </p>
          </div>
        </div>

        {/* 닉네임 입력 카드 */}
        <Card variant="elevated" className="animate-slide-up">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="nickname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                닉네임
              </label>
              <input
                id="nickname"
                type="text"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setError('');
                }}
                placeholder="닉네임을 입력하세요"
                className="w-full px-4 py-3 text-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all"
                maxLength={10}
                disabled={isLoading}
                autoFocus
              />
              
              {/* 닉네임 길이 표시 */}
              <div className="mt-2 flex justify-between items-center">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {nickname.length}/10
                </div>
                {error && (
                  <div className="text-xs text-impostor-500 animate-fade-in">
                    {error}
                  </div>
                )}
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={isLoading}
              disabled={nickname.trim().length < 2}
            >
              게임 입장
            </Button>
          </form>

          {/* 게임 설명 */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-start space-x-2">
                <span className="text-citizen-500">•</span>
                <span>시민은 모든 미션을 완료하거나 임포스터를 찾아내야 승리합니다</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-impostor-500">•</span>
                <span>임포스터는 시민을 제거하고 사보타주로 혼란을 일으킵니다</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-primary-500">•</span>
                <span>채팅으로 소통하며 추리하여 승리를 쟁취하세요!</span>
              </div>
            </div>
          </div>
        </Card>

        {/* 푸터 */}
        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>© 2024 Chatmongus. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}