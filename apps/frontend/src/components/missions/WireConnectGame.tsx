import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';

interface Wire {
  id: number;
  leftColor: string;
  rightColor: string;
  connected: boolean;
}

interface WireConnectGameProps {
  onComplete: () => void;
}

export function WireConnectGame({ onComplete }: WireConnectGameProps) {
  const [wires, setWires] = useState<Wire[]>([
    { id: 1, leftColor: 'bg-red-500', rightColor: 'bg-red-500', connected: false },
    { id: 2, leftColor: 'bg-blue-500', rightColor: 'bg-blue-500', connected: false },
    { id: 3, leftColor: 'bg-yellow-500', rightColor: 'bg-yellow-500', connected: false },
    { id: 4, leftColor: 'bg-green-500', rightColor: 'bg-green-500', connected: false },
  ]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [shuffledRight, setShuffledRight] = useState<Wire[]>([]);
  const [connections, setConnections] = useState<{ left: number; right: number }[]>([]);

  useEffect(() => {
    // 오른쪽 와이어 섞기
    const shuffled = [...wires].sort(() => Math.random() - 0.5);
    setShuffledRight(shuffled);
  }, []);

  const handleLeftClick = (wireId: number) => {
    setSelectedLeft(wireId);
  };

  const handleRightClick = (wireId: number) => {
    if (selectedLeft === null) return;

    const leftWire = wires.find(w => w.id === selectedLeft);
    const rightWire = wires.find(w => w.id === wireId);

    if (leftWire && rightWire && leftWire.leftColor === rightWire.rightColor) {
      const newConnection = { left: selectedLeft, right: wireId };
      setConnections([...connections, newConnection]);
      
      const updatedWires = wires.map(w => 
        w.id === selectedLeft || w.id === wireId 
          ? { ...w, connected: true }
          : w
      );
      setWires(updatedWires);

      // 모든 와이어가 연결되었는지 확인
      if (updatedWires.every(w => w.connected)) {
        setTimeout(onComplete, 500);
      }
    }

    setSelectedLeft(null);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        같은 색깔의 와이어를 연결하세요
      </p>
      
      <div className="relative bg-gray-100 dark:bg-gray-700 rounded-lg p-8">
        <div className="flex justify-between items-center">
          {/* 왼쪽 와이어 */}
          <div className="space-y-4">
            {wires.map((wire) => (
              <button
                key={`left-${wire.id}`}
                onClick={() => !wire.connected && handleLeftClick(wire.id)}
                disabled={wire.connected}
                className={`w-12 h-12 rounded-full ${wire.leftColor} ${
                  wire.connected ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'
                } ${selectedLeft === wire.id ? 'ring-4 ring-white' : ''} transition-all`}
              />
            ))}
          </div>

          {/* 연결선 SVG */}
          <svg className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
            {connections.map((conn, idx) => {
              const leftIdx = wires.findIndex(w => w.id === conn.left);
              const rightIdx = shuffledRight.findIndex(w => w.id === conn.right);
              
              const x1 = 76; // 왼쪽 와이어 X 위치
              const y1 = 56 + leftIdx * 64; // 왼쪽 와이어 Y 위치
              const x2 = 324; // 오른쪽 와이어 X 위치  
              const y2 = 56 + rightIdx * 64; // 오른쪽 와이어 Y 위치

              return (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="currentColor"
                  strokeWidth="3"
                  className="text-gray-400 dark:text-gray-500"
                />
              );
            })}
          </svg>

          {/* 오른쪽 와이어 */}
          <div className="space-y-4">
            {shuffledRight.map((wire) => (
              <button
                key={`right-${wire.id}`}
                onClick={() => !wire.connected && handleRightClick(wire.id)}
                disabled={wire.connected || selectedLeft === null}
                className={`w-12 h-12 rounded-full ${wire.rightColor} ${
                  wire.connected ? 'opacity-50 cursor-not-allowed' : 
                  selectedLeft !== null ? 'hover:scale-110' : 'opacity-70'
                } transition-all`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="text-center">
        <span className="text-sm text-gray-500 dark:text-gray-400">
          진행도: {connections.length}/{wires.length}
        </span>
      </div>
    </div>
  );
}