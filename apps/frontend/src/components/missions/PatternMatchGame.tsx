import { useState, useEffect } from 'react';

interface PatternMatchGameProps {
  onComplete: () => void;
}

export function PatternMatchGame({ onComplete }: PatternMatchGameProps) {
  const [pattern, setPattern] = useState<number[]>([]);
  const [userPattern, setUserPattern] = useState<number[]>([]);
  const [showPattern, setShowPattern] = useState(false);
  const [currentHighlight, setCurrentHighlight] = useState<number | null>(null);
  const [isError, setIsError] = useState(false);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    generatePattern();
  }, [level]);

  const generatePattern = () => {
    const newPattern: number[] = [];
    const patternLength = 3 + level;
    
    for (let i = 0; i < patternLength; i++) {
      newPattern.push(Math.floor(Math.random() * 9));
    }
    
    setPattern(newPattern);
    setUserPattern([]);
    showPatternSequence(newPattern);
  };

  const showPatternSequence = async (patternToShow: number[]) => {
    setShowPattern(true);
    
    for (let i = 0; i < patternToShow.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setCurrentHighlight(patternToShow[i]);
      await new Promise(resolve => setTimeout(resolve, 400));
      setCurrentHighlight(null);
    }
    
    setShowPattern(false);
  };

  const handleButtonClick = (index: number) => {
    if (showPattern) return;

    const newUserPattern = [...userPattern, index];
    setUserPattern(newUserPattern);

    // 패턴 확인
    const currentIndex = newUserPattern.length - 1;
    if (pattern[currentIndex] !== index) {
      // 틀림
      setIsError(true);
      setTimeout(() => {
        setUserPattern([]);
        setIsError(false);
        showPatternSequence(pattern);
      }, 1000);
    } else if (newUserPattern.length === pattern.length) {
      // 완료
      if (level >= 3) {
        setTimeout(onComplete, 500);
      } else {
        setLevel(level + 1);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {showPattern ? '패턴을 기억하세요!' : '패턴을 따라하세요'}
        </p>
        <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
          레벨 {level}/3
        </span>
      </div>
      
      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-6">
        {/* 버튼 그리드 */}
        <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
            <button
              key={index}
              onClick={() => handleButtonClick(index)}
              disabled={showPattern}
              className={`h-20 rounded-lg transition-all transform ${
                currentHighlight === index
                  ? 'bg-yellow-400 scale-110 shadow-lg'
                  : userPattern[userPattern.length - 1] === index && !showPattern
                  ? 'bg-blue-500 scale-105'
                  : isError && userPattern.includes(index)
                  ? 'bg-red-500'
                  : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500'
              } ${showPattern ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="w-2 h-2 bg-white/30 rounded-full mx-auto"></div>
            </button>
          ))}
        </div>

        {/* 진행 상태 */}
        <div className="mt-6 flex justify-center space-x-2">
          {pattern.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full ${
                index < userPattern.length
                  ? isError ? 'bg-red-500' : 'bg-green-500'
                  : 'bg-gray-400 dark:bg-gray-500'
              }`}
            />
          ))}
        </div>

        {isError && (
          <div className="text-center mt-4">
            <span className="text-red-500 font-semibold">틀렸습니다! 다시 보여드릴게요.</span>
          </div>
        )}
      </div>
    </div>
  );
}