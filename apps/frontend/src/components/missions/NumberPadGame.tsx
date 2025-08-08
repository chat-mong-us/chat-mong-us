import { useState, useEffect } from 'react';

interface NumberPadGameProps {
  onComplete: () => void;
}

export function NumberPadGame({ onComplete }: NumberPadGameProps) {
  const [code, setCode] = useState<string>('');
  const [targetCode, setTargetCode] = useState<string>('');
  const [showCode, setShowCode] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    // 랜덤 5자리 코드 생성
    const randomCode = Math.floor(10000 + Math.random() * 90000).toString();
    setTargetCode(randomCode);
    
    // 3초 후 코드 숨기기
    const timer = setTimeout(() => {
      setShowCode(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleNumberClick = (num: string) => {
    if (code.length < 5) {
      const newCode = code + num;
      setCode(newCode);
      
      // 5자리 입력 완료시 확인
      if (newCode.length === 5) {
        if (newCode === targetCode) {
          setTimeout(onComplete, 500);
        } else {
          setIsError(true);
          setTimeout(() => {
            setCode('');
            setIsError(false);
          }, 1000);
        }
      }
    }
  };

  const handleClear = () => {
    setCode('');
    setIsError(false);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {showCode ? '아래 코드를 기억하세요!' : '기억한 코드를 입력하세요'}
      </p>
      
      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-6">
        {/* 코드 디스플레이 */}
        <div className="bg-gray-900 rounded-lg p-4 mb-6">
          <div className={`text-center text-3xl font-mono ${
            isError ? 'text-red-500' : showCode ? 'text-green-400' : 'text-blue-400'
          }`}>
            {showCode ? targetCode : code.padEnd(5, '_')}
          </div>
        </div>

        {/* 숫자 패드 */}
        {!showCode && (
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberClick(num.toString())}
                disabled={code.length >= 5}
                className="h-12 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-bold text-lg transition-colors"
              >
                {num}
              </button>
            ))}
            <button
              onClick={handleClear}
              className="h-12 bg-red-500 hover:bg-red-600 text-white rounded-lg font-bold transition-colors"
            >
              C
            </button>
            <button
              onClick={() => handleNumberClick('0')}
              disabled={code.length >= 5}
              className="h-12 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-bold text-lg transition-colors"
            >
              0
            </button>
            <button
              onClick={handleClear}
              className="h-12 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-bold transition-colors"
            >
              ←
            </button>
          </div>
        )}

        {isError && (
          <div className="text-center mt-4">
            <span className="text-red-500 font-semibold">틀렸습니다! 다시 시도하세요.</span>
          </div>
        )}
      </div>
    </div>
  );
}