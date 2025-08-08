import { useState, useRef, useEffect } from 'react';

interface CardSwipeGameProps {
  onComplete: () => void;
}

interface Card {
  id: number;
  label: string;
  isCorrect: boolean;
  color: string;
}

export function CardSwipeGame({ onComplete }: CardSwipeGameProps) {
  // 카드 색상을 랜덤하게 섞기
  const colors = [
    'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)',
    'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)'
  ];
  
  const [cards] = useState<Card[]>(() => {
    const shuffledColors = [...colors].sort(() => Math.random() - 0.5);
    return [
      { id: 1, label: 'ID CARD', isCorrect: true, color: shuffledColors[0] },
      { id: 2, label: 'ID CARD', isCorrect: false, color: shuffledColors[1] },
      { id: 3, label: 'ID CARD', isCorrect: false, color: shuffledColors[2] },
    ].sort(() => Math.random() - 0.5); // 카드 순서도 랜덤
  });
  
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cardPosition, setCardPosition] = useState({ x: 0, y: 0 });
  const [slotProgress, setSlotProgress] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [attemptedCards, setAttemptedCards] = useState<Set<number>>(new Set());
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 });
  const [initialCardPos, setInitialCardPos] = useState({ x: 0, y: 0 });
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleCardSelect = (card: Card) => {
    setSelectedCard(card);
    setShowError(false);
    setCardPosition({ x: 0, y: 0 });
    setSlotProgress(0);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!selectedCard || !cardRef.current) return;
    
    e.preventDefault();
    setIsDragging(true);
    
    const rect = cardRef.current.getBoundingClientRect();
    setInitialCardPos({ x: rect.left, y: rect.top });
    setDragStartPos({ x: e.clientX, y: e.clientY });
    setIsSuccess(false);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !selectedCard) return;

    // 카드 위치 업데이트
    const deltaX = e.clientX - dragStartPos.x;
    const deltaY = e.clientY - dragStartPos.y;
    setCardPosition({ x: deltaX, y: deltaY });

    // 슬롯 진행도 계산
    if (trackRef.current) {
      const track = trackRef.current.getBoundingClientRect();
      const cardCenterX = initialCardPos.x + deltaX + 64; // 카드 폭의 절반
      const progress = Math.max(0, Math.min(100, ((cardCenterX - track.left) / track.width) * 100));
      setSlotProgress(progress);
    }
  };

  const handleMouseUp = (e: MouseEvent) => {
    if (!isDragging || !selectedCard) return;
    
    setIsDragging(false);
    
    // 카드를 90% 이상 스와이프했는지 확인
    if (slotProgress > 90) {
      setAttemptedCards(prev => new Set(prev).add(selectedCard.id));
      
      if (selectedCard.isCorrect) {
        setIsSuccess(true);
        setTimeout(() => {
          onComplete();
        }, 500);
      } else {
        setShowError(true);
        setTimeout(() => {
          resetCard();
          setShowError(false);
        }, 2000);
      }
    } else {
      resetCard();
    }
  };

  const resetCard = () => {
    setCardPosition({ x: 0, y: 0 });
    setSlotProgress(0);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!selectedCard || !cardRef.current) return;
    
    const touch = e.touches[0];
    const rect = cardRef.current.getBoundingClientRect();
    
    setIsDragging(true);
    setInitialCardPos({ x: rect.left, y: rect.top });
    setDragStartPos({ x: touch.clientX, y: touch.clientY });
    setIsSuccess(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !selectedCard) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - dragStartPos.x;
    const deltaY = touch.clientY - dragStartPos.y;
    setCardPosition({ x: deltaX, y: deltaY });

    if (trackRef.current) {
      const track = trackRef.current.getBoundingClientRect();
      const cardCenterX = initialCardPos.x + deltaX + 64;
      const progress = Math.max(0, Math.min(100, ((cardCenterX - track.left) / track.width) * 100));
      setSlotProgress(progress);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    handleMouseUp(e as any);
  };

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      handleMouseMove(e);
    };

    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (isDragging) {
        handleMouseUp(e);
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
      document.body.style.cursor = 'grabbing';
    } else {
      document.body.style.cursor = 'auto';
    }

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
      document.body.style.cursor = 'auto';
    };
  }, [isDragging, selectedCard, dragStartPos, initialCardPos, slotProgress]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        올바른 카드를 선택하여 오른쪽 끝까지 스와이프하세요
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
          >
            <div 
              className={`absolute top-0 left-0 h-full transition-all ${
                isSuccess ? 'bg-green-500' : showError ? 'bg-red-500' : 'bg-blue-500'
              }`}
              style={{ width: `${slotProgress}%` }}
            />
          </div>
        </div>

        {/* 카드 선택 영역 */}
        <div className="flex justify-center space-x-4 mb-6">
          {cards.map((card) => {
            const isAttempted = attemptedCards.has(card.id);
            const showRealStatus = isAttempted && !card.isCorrect;
            
            return (
              <button
                key={card.id}
                onClick={() => handleCardSelect(card)}
                disabled={isAttempted && !card.isCorrect}
                className={`relative w-28 h-20 rounded-lg shadow-lg transform transition-all ${
                  selectedCard?.id === card.id ? 'scale-110 ring-4 ring-white' : 'hover:scale-105'
                } ${isSuccess && selectedCard?.id === card.id ? 'opacity-50' : ''} ${
                  showRealStatus ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                style={{
                  background: showRealStatus 
                    ? 'linear-gradient(135deg, #6b7280 0%, #374151 100%)'
                    : card.color
                }}
              >
                <div className="absolute top-2 left-2 text-white text-xs font-bold">
                  {showRealStatus ? (card.id === 2 ? 'FAKE' : 'EXPIRED') : 'ID CARD'}
                </div>
                <div className="absolute bottom-2 right-2 w-6 h-4 bg-yellow-400 rounded"></div>
                {showRealStatus && (
                  <div className="absolute top-1 right-1 text-xs">❌</div>
                )}
              </button>
            );
          })}
        </div>

        {/* 선택된 카드 (드래그 가능) */}
        {selectedCard && !attemptedCards.has(selectedCard.id) && (
          <div className="flex justify-center relative h-24">
            <div
              ref={cardRef}
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className={`absolute w-32 h-20 rounded-lg shadow-2xl ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              } ${isSuccess ? 'opacity-50' : ''}`}
              style={{
                background: selectedCard.color,
                transform: `translate(${cardPosition.x}px, ${cardPosition.y}px) ${isDragging ? 'scale(1.1)' : 'scale(1)'}`,
                userSelect: 'none',
                WebkitUserSelect: 'none',
                touchAction: 'none',
                transition: isDragging ? 'none' : 'transform 0.2s',
              }}
            >
              <div className="absolute top-2 left-2 text-white text-xs font-bold">
                ID CARD
              </div>
              <div className="absolute bottom-2 right-2 w-8 h-6 bg-yellow-400 rounded"></div>
              <div className="absolute bottom-2 left-2 text-white text-xs">
                {isSuccess ? '✓' : '>>>>'}
              </div>
            </div>
          </div>
        )}

        {showError && (
          <div className="text-center mt-4">
            <span className="text-red-500 font-semibold">
              잘못된 카드입니다! 다른 카드를 선택하세요.
            </span>
          </div>
        )}

        {isSuccess && (
          <div className="text-center mt-4">
            <span className="text-green-500 font-semibold">성공!</span>
          </div>
        )}

        {attemptedCards.size > 0 && !isSuccess && (
          <div className="text-center mt-4">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              시도한 카드: {attemptedCards.size}/3
            </span>
          </div>
        )}
      </div>

      <div className="text-center">
        <span className="text-xs text-gray-500 dark:text-gray-400">
          카드를 선택한 후 클릭하고 오른쪽으로 드래그하세요
        </span>
      </div>
    </div>
  );
}