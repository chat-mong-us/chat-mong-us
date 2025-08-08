import { useState, useRef } from 'react';

interface CardSwipeGameProps {
  onComplete: () => void;
}

export function CardSwipeGame({ onComplete }: CardSwipeGameProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [cardPosition, setCardPosition] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = () => {
    setIsDragging(true);
    setIsSuccess(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !trackRef.current) return;

    const track = trackRef.current.getBoundingClientRect();
    const newPosition = ((e.clientX - track.left) / track.width) * 100;

    if (newPosition >= 0 && newPosition <= 100) {
      setCardPosition(newPosition);
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;

    setIsDragging(false);

    // 카드를 90% 이상 스와이프했는지 확인
    if (cardPosition > 90) {
      setIsSuccess(true);
      setTimeout(onComplete, 500);
    } else {
      // 실패시 원위치로
      setCardPosition(0);
    }
  };

  const handleTouchStart = () => {
    setIsDragging(true);
    setIsSuccess(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !trackRef.current) return;

    const track = trackRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const newPosition = ((touch.clientX - track.left) / track.width) * 100;

    if (newPosition >= 0 && newPosition <= 100) {
      setCardPosition(newPosition);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        카드를 오른쪽 끝까지 스와이프하세요
      </p>

      <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-8">
        {/* 카드 리더기 */}
        <div className="relative bg-gray-800 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <div className="text-xs text-gray-400 font-mono">CARD READER v2.0</div>
          </div>

          {/* 슬롯 */}
          <div
            ref={trackRef}
            className="relative h-2 bg-gray-900 rounded-full overflow-hidden"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleMouseUp}
          >
            <div
              className={`absolute top-0 left-0 h-full transition-all ${
                isSuccess ? 'bg-green-500' : 'bg-blue-500'
              }`}
              style={{ width: `${cardPosition}%` }}
            />
          </div>
        </div>

        {/* 카드 */}
        <div className="flex justify-center">
          <div
            ref={cardRef}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            className={`relative w-32 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg shadow-lg cursor-grab active:cursor-grabbing transform transition-transform ${
              isDragging ? 'scale-105' : 'hover:scale-105'
            } ${isSuccess ? 'opacity-50' : ''}`}
            style={{
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
          >
            <div className="absolute top-2 left-2 text-white text-xs font-bold">ID CARD</div>
            <div className="absolute bottom-2 right-2 w-8 h-6 bg-yellow-400 rounded"></div>
            <div className="absolute bottom-2 left-2 text-white text-xs">
              {isSuccess ? '✓' : '>>>>'}
            </div>
          </div>
        </div>

        {isSuccess && (
          <div className="text-center mt-4">
            <span className="text-green-500 font-semibold">성공!</span>
          </div>
        )}
      </div>

      <div className="text-center">
        <span className="text-xs text-gray-500 dark:text-gray-400">
          카드를 클릭하고 오른쪽으로 드래그하세요
        </span>
      </div>
    </div>
  );
}
